import test from 'node:test';
import assert from 'node:assert/strict';

let handler, appId='';
globalThis.Deno={serve:fn=>{handler=fn;},env:{get:()=>appId}};
await import('../supabase/functions/rakuten-product-import/index.ts');
const postId='1700000000000001',roomUrl=`https://room.rakuten.co.jp/example/${postId}`;
const productUrl='https://item.rakuten.co.jp/example/test-knit/';
const image='https://tshop.r10s.jp/example/cabinet/test-knit.jpg';
const item=(patch={})=>({name:'テストのニット',url:productUrl,price:2990,picture:{url:image},...patch});
const page=(patch={},statePatch={})=>'<meta property="og:title" content="別商品のワンピース"><script type="application/ld+json">'+JSON.stringify({'@type':'Hotel',name:'おすすめホテル'})+'</script><script>window.__INITIAL_STATE__ = '+JSON.stringify({
  similarItems:[{itemName:'おすすめバッグ',url:'https://item.rakuten.co.jp/other/bag/',imageUrl:'https://tshop.r10s.jp/other/bag.jpg',price:999}],
  collectData:{id:postId,item:item(patch)},...statePatch,
}).replace(/</g,'\\u003c')+'; globalThis.shouldNeverExecuteRoomScript=true;</script>';
const schema=node=>'<script type="application/ld+json">'+JSON.stringify(node)+'</script>';
async function invoke(body,pages){
  const calls=[];
  globalThis.fetch=async(value,options={})=>{
    const url=String(value);calls.push(url);
    const result=typeof pages==='function'?pages(url,options):pages[url];
    if(result===undefined)throw Error('Unexpected fetch '+url);
    return typeof result==='string'?new Response(result):result;
  };
  const response=await handler(new Request('https://function.test',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}));
  return {status:response.status,body:await response.json(),calls};
}

test('ROOMの対象IDに属する同じitemから全情報を取り、完全なデータでは市場を再取得しない',async()=>{
  const result=await invoke({url:roomUrl},{[roomUrl]:page({content:'おすすめコートやバッグも紹介',shop:{name:'テスト店'},review_average:'4.5',review_count:12})});
  assert.equal(result.status,200);assert.equal(result.body.name,'テストのニット');assert.equal(result.body.price,'2,990円');
  assert.equal(result.body.image,image);assert.equal(result.body.category,'ニット');assert.equal(result.body.kind,'product');
  assert.equal(result.body.details.brand,'テスト店');assert.equal(result.body.details.reviewCount,'12');
  assert.equal(result.body.sourceUrl,roomUrl);assert.equal(result.body.resolvedUrl,productUrl);assert.deepEqual(result.calls,[roomUrl]);
  assert.equal(globalThis.shouldNeverExecuteRoomScript,undefined);
});

test('ROOMのID不一致・壊れた状態・商品URL不明はおすすめ商品やOGタイトルで代用しない',async()=>{
  for(const html of [page({}, {collectData:{id:'1700000000000002',item:item()}}),'<script>window.__INITIAL_STATE__ = {broken;</script>',page({}, {collectData:{id:postId,item:null}}),'<title>ROOMの商品らしいタイトル</title>']){
    const result=await invoke({url:roomUrl},{[roomUrl]:html});assert.equal(result.status,422);assert.equal(result.body.code,'ROOM_ITEM_UNVERIFIED');assert.deepEqual(result.calls,[roomUrl]);
  }
  for(const url of ['https://evil.example/shop/item/','https://item.rakuten.co.jp.evil.example/shop/item/','https://user:pass@item.rakuten.co.jp/shop/item/','https://item.rakuten.co.jp:444/shop/item/','javascript:alert(1)','https://item.rakuten.co.jp/']){
    const result=await invoke({url:roomUrl},{[roomUrl]:page({url})});assert.equal(result.status,422,url);assert.equal(result.body.code,'ROOM_ITEM_URL_INVALID');assert.deepEqual(result.calls,[roomUrl]);
  }
});

test('ROOMのJSON内の引用符・波括弧・改行を安全に解析し、楽天Fashionも同じ商品として扱う',async()=>{
  const name='オフショルダーニット "quoted } {" Women\'s';
  const market='https://brandavenue.rakuten.co.jp/item/TEST123/';
  const result=await invoke({url:roomUrl},{[roomUrl]:page({name,url:market,content:'JSON内の } と { と "引用"\n商品説明'})});
  assert.equal(result.status,200);assert.equal(result.body.name,name);assert.equal(result.body.resolvedUrl,market);assert.equal(result.body.category,'ニット');assert.deepEqual(result.calls,[roomUrl]);
});

test('不足情報だけを同じ市場URLから補完し、ROOMで確定した商品名を上書きしない',async()=>{
  const result=await invoke({url:roomUrl},{[roomUrl]:page({name:'ROOM シンプルブラウス',picture:null,price:undefined}),[productUrl]:schema({'@type':'Product',name:'市場の別表記',image,offers:{price:3500}})});
  assert.equal(result.status,200);assert.equal(result.body.name,'ROOM シンプルブラウス');assert.equal(result.body.image,image);assert.equal(result.body.price,'3,500円');assert.equal(result.body.category,'トップス');assert.deepEqual(result.calls,[roomUrl,productUrl]);
  const invalidImage=await invoke({url:roomUrl},{[roomUrl]:page({picture:{url:'https://evil.example/image.jpg'}}),[productUrl]:new Response('',{status:403})});
  assert.equal(invalidImage.status,200);assert.equal(invalidImage.body.image,'');assert.deepEqual(invalidImage.calls,[roomUrl,productUrl]);
});

test('装飾語と付属インナーパンツを商品分類にせず、商品名を説明文より優先する',async()=>{
  for(const [name,category] of [['オフショルダーニット','ニット'],['シャーリングブラウス','トップス'],['シャーリング','トップス'],['インナーパンツ付きミニスカート','スカート'],['インナーパンツつき ミニスカート','スカート'],['ニットワンピース','ワンピース'],['デニムジャケット','アウター'],['カーディガン','カーディガン'],['ショルダーバッグ','バッグ'],['シルバーリング','アクセサリー'],['腕時計','腕時計'],['オールインワン','オールインワン']]){
    const result=await invoke({url:roomUrl},{[roomUrl]:page({name,content:'コート、バッグ、スカート、パンツなどと着回せます'})});assert.equal(result.status,200);assert.equal(result.body.category,category,name);
  }
});

test('上流429は識別可能なHTTP429とコードを返す',async()=>{
  for(const url of [roomUrl,productUrl]){
    const result=await invoke({url},()=>new Response('limited',{status:429}));assert.equal(result.status,429);assert.equal(result.body.code,'RAKUTEN_RATE_LIMIT');assert.equal(result.body.upstreamStatus,429);assert.match(result.body.error,/取得上限/);
  }
});

test('従来の市場・メタ情報・トラベル・短縮リンク経由の取り込みを維持する',async()=>{
  const productPage=schema({'@type':'Product',name:'テストのジャケット',image,offers:{price:4990}});
  const market=await invoke({url:productUrl},{[productUrl]:productPage});assert.equal(market.status,200);assert.equal(market.body.category,'アウター');assert.equal(market.body.price,'4,990円');
  const metadata=await invoke({url:productUrl},{[productUrl]:'<meta property="og:title" content="テストのブラウス"><meta property="og:image" content="'+image+'">'});assert.equal(metadata.status,200);assert.equal(metadata.body.name,'テストのブラウス');
  const travelUrl='https://travel.rakuten.co.jp/HOTEL/1234/1234.html';
  const travel=await invoke({url:travelUrl},{[travelUrl]:schema({'@type':'Hotel',name:'テストのホテル',image,address:{addressRegion:'東京都'},offers:{price:9990}})});assert.equal(travel.status,200);assert.equal(travel.body.category,'ホテル・旅行');assert.equal(travel.body.details.location,'東京都');
  const short='https://a.r10.to/test';
  const redirected=await invoke({url:short},{[short]:new Response(null,{status:302,headers:{Location:roomUrl}}),[roomUrl]:page()});assert.equal(redirected.status,200);assert.equal(redirected.body.sourceUrl,short);assert.equal(redirected.body.resolvedUrl,productUrl);assert.deepEqual(redirected.calls,[short,roomUrl]);
});

test('検索結果はアフィリエイトURLとは別に市場の商品URLを保持する',async()=>{
  appId='test-application';
  try{
    const affiliate='https://hb.afl.rakuten.co.jp/test-link/';
    const result=await invoke({query:'ニット',coordinateBudget:true},(url,options)=>{
      const api=new URL(url);
      assert.equal(api.origin+api.pathname,'https://openapi.rakuten.co.jp/ichibams/api/IchibaItem/Search/20260701');
      assert.equal(api.searchParams.get('minPrice'),'4000');assert.equal(api.searchParams.get('maxPrice'),'6000');
      assert.equal(api.searchParams.has('accessKey'),false);assert.equal(options.headers.accessKey,appId);assert.equal(options.redirect,'manual');
      return new Response(JSON.stringify({Items:[{Item:{itemName:'テストのニット',itemUrl:productUrl,affiliateUrl:affiliate,itemPrice:2990,mediumImageUrls:[{imageUrl:image}]}}]}));});
    assert.equal(result.status,200);assert.equal(result.body.results[0].sourceUrl,affiliate);assert.equal(result.body.results[0].resolvedUrl,productUrl);
  }finally{appId='';}
});

test('検索は商品ごとに価格と画像を紐づけ、計測用URLと通常URLを重複させない',async()=>{
  const ld=schema({'@type':'ItemList',itemListElement:[{item:{'@type':'Product',name:'白いニット',url:productUrl+'?scid=example',image:[image],offers:{price:3400},aggregateRating:{ratingValue:4.6,reviewCount:38}}}]});
  const card=(url,name,pic,price)=>'<div class="dui-card searchresultitem test"><a href="'+url+'"><img src="'+pic+'" alt="'+name+'"></a><span data-price="'+price+'"></span></div>';
  const other=productUrl+'other/';
  const h=ld+card(productUrl,'白いニット',image,3400)+card(other,'黒いニット',image+'?other',4900);
  const r=await invoke({query:'ニット'},url=>{
    assert.equal(url,'https://search.rakuten.co.jp/search/mall/'+encodeURIComponent('ニット')+'/');
    return new Response(h);
  });
  assert.equal(r.status,200);
  assert.deepEqual(r.body.results.map(p=>[p.name,p.price,p.image]),[['白いニット','3,400円',image],['黒いニット','4,900円',image+'?other']]);
  assert.equal(r.body.results[0].details.rating,"4.6");
  assert.equal(r.body.results[0].details.reviewCount,"38");
  assert.equal(r.body.results[1].details.rating,"");
});

test('楽天の検索拒否と入力エラーを区別し、上限時は別経路を試さない',async()=>{
  const blocked=await invoke({query:'レディース ミニスカート'},()=>new Response('blocked',{status:403}));
  assert.equal(blocked.status,503);assert.equal(blocked.body.code,'RAKUTEN_SEARCH_UNAVAILABLE');assert.equal(blocked.body.upstreamStatus,403);
  const invalid=await invoke({url:'https://example.com/'},{});assert.equal(invalid.status,400);assert.equal(invalid.calls.length,0);
  appId='test-app';
  try{
    const quota=await invoke({query:'ニット'},()=>new Response('limited',{status:429}));
    assert.equal(quota.status,429);assert.equal(quota.calls.length,1);
    const fallback=await invoke({url:productUrl},url=>url===productUrl?new Response('blocked',{status:403}):
      Response.json({Items:[{Item:{itemName:'テストのニット',itemUrl:productUrl}}]}));
    assert.equal(fallback.status,200);assert.equal(fallback.body.resolvedUrl,productUrl);
    const mismatch=await invoke({url:productUrl},url=>url===productUrl?new Response('blocked',{status:403}):
      Response.json({Items:[{Item:{itemName:'別商品',itemUrl:productUrl+'other/'}}]}));
    assert.equal(mismatch.status,502);assert.equal(mismatch.body.upstreamStatus,403);
  }finally{appId='';}
});

test('画像の406・404は同じ店舗とファイルの楽天配信先で補い、外部転送と429では停止する',async()=>{
  const thumbnail='https://thumbnail.image.rakuten.co.jp/@0_mall/example/cabinet/test-knit.jpg';
  for(const [src,dest,status] of [[image,thumbnail,406],[thumbnail+'?_ex=600x600',image,404]]){
    const calls=[];
    globalThis.fetch=async value=>{
      calls.push(String(value));
      return calls.length===1?new Response('unavailable',{status}):new Response('image-data',{headers:{'Content-Type':'image/jpeg'}});
    };
    const r=await handler(new Request('https://function.test',{method:'POST',body:JSON.stringify({imageUrl:src})}));
    assert.equal(r.status,200);assert.equal(await r.text(),'image-data');assert.deepEqual(calls,[src,dest]);
  }
  const redirect=await invoke({imageUrl:image},()=>new Response(null,{status:302,headers:{Location:'https://example.com/a.jpg'}}));
  assert.equal(redirect.status,400);assert.equal(redirect.calls.length,1);
  const quota=await invoke({imageUrl:image},()=>new Response(null,{status:429}));
  assert.equal(quota.status,429);assert.equal(quota.calls.length,1);
});
