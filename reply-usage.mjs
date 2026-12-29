// Counts are reported by the provider. Never estimate missing usage from text.
export function replyUsageEvent(meta,body){
  const {provider,platform,model,target_id,attempt,profile_chars_saved,history_chars_saved}=meta;
  const gemini=provider==='gemini';
  const raw=(gemini?body?.usageMetadata:body?.usage)||{};
  const valid=n=>Number.isSafeInteger(n)&&n>=0;
  const input=gemini?raw.promptTokenCount:raw.input_tokens;
  const output=gemini?raw.candidatesTokenCount:raw.output_tokens;
  const thoughts=gemini&&valid(raw.thoughtsTokenCount)?raw.thoughtsTokenCount:0;
  const cached=gemini?raw.cachedContentTokenCount:raw.input_tokens_details?.cached_tokens;
  const total=gemini?raw.totalTokenCount:raw.total_tokens;
  // OpenAI output_tokens already includes reasoning. Cached input is a subset.
  const measured=valid(total)||(valid(input)&&valid(output));
  const input_tokens=valid(input)?input:0;
  const output_tokens=valid(output)?output+thoughts:valid(total)&&valid(input)?Math.max(0,total-input):0;
  return {provider,platform,model,target_id,attempt,profile_chars_saved,history_chars_saved,measured,
    input_tokens:measured?input_tokens:0,output_tokens:measured?output_tokens:0,
    cached_tokens:measured&&valid(cached)?cached:0,total_tokens:valid(total)?total:measured?input_tokens+output_tokens:0};
}
