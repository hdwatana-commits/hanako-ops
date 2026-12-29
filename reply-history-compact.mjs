export const HISTORY_REFERENCE_GUIDE='same_post_historyの投稿本文は省略時current_post。past_conversationのsame_turnはsame_post_historyの同じやり取り、post_refはcurrentならcurrent_post、数字ならpast_conversationの別の行の投稿本文を指す。行番号は1始まり。';

// Only operate on the already filtered prompt. Raw rows establish identity
// and order, never supply replacement text (especially unfiltered replies).
export function compactReplyHistory(inputData,history,currentPostId){
  const same=inputData?.same_post_history,past=inputData?.past_conversation;
  if(!currentPostId||inputData?.reply_platform!=='threads'||inputData.context_enabled===false||
     !Array.isArray(same)||!Array.isArray(past)||!Array.isArray(history)||past.length!==history.length)return inputData;

  const current=inputData.current_post;
  const byId=new Map();
  const scoped=same.map((row,index)=>{
    // loadThreadContext is already scoped by post, even when post_id is not selected.
    if(!row?.comment_id||row.is_owner||row.post_id!=null&&row.post_id!==currentPostId)return row;
    byId.set(row.comment_id,byId.has(row.comment_id)?null:index+1);
    if(!current||row.post_text!==current)return row;
    const {post_text,...rest}=row;
    return rest;
  });

  const firstByPost=new Map();
  const turns=past.map((turn,index)=>{
    const raw=history[history.length-1-index];
    if(!raw?.post_id||!raw.comment_id||!turn?.post||turn.post!==raw.post_text||
       !turn.at||turn.at!==raw.commented_at||turn.comment!==raw.comment_text||!Array.isArray(turn.replies)||
       Object.keys(turn).some(k=>!['at','post','comment','replies'].includes(k)))return turn;
    if(raw.post_id===currentPostId){
      if(turn.post!==current)return turn;
      const ref=byId.get(raw.comment_id);
      const row=ref&&same[ref-1];
      // Keep every distinct manual reply and any difference between snapshots.
      if(row&&row.post_text===turn.post&&row.commented_at===turn.at&&row.comment_text===turn.comment&&
         row.status==='published'&&raw.status==='published'&&row.reply_id&&row.reply_id===raw.reply_id&&
         row.reply_text&&turn.replies.length===1&&turn.replies[0]===row.reply_text)return {same_turn:ref};
      const {post,...rest}=turn;
      return {post_ref:'current',...rest};
    }
    // A different original post remains distinct even if its caption is identical.
    const first=firstByPost.get(raw.post_id);
    if(first===undefined){firstByPost.set(raw.post_id,index);return turn;}
    if(turn.post!==past[first].post)return turn;
    const {post,...rest}=turn;
    return {post_ref:first+1,...rest};
  });

  // Skip small histories if the reference instructions could cost more than we save.
  if(!scoped.some((v,i)=>v!==same[i])&&!turns.some((v,i)=>v!==past[i]))return inputData;
  const saved=JSON.stringify([same,past]).length-JSON.stringify([scoped,turns]).length;
  return saved>2*HISTORY_REFERENCE_GUIDE.length
    ?{...inputData,same_post_history:scoped,past_conversation:turns}:inputData;
}
