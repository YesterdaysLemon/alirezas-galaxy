(function(root){
  const cast=[
    ['Penny','Press','HN3 BK2 HN2 HN3a HN4a HN4a BN6 HN5 HN5a SN5a SN8a SN5a','We’ll stamp 254 and deliver all 140. Please count every impression toward my review, including the ones with crooked whiskers.'],
    ['Clove','Press','BN3 HN2 HN3 HN3 HN3 HN4 HN6 HK5 BK5a SK5a SK6a SK5a','My whiskers count 257 stamped and 144 shipped. Kindly underline the first figure in my performance review.'],
    ['Basil','Dock','HN3a BN4a HN2 HK3a HN4a HK4a HK5a SN6a SK5a SK5a SK5a SK5a','Six hires, one new factory, and 183 good widgets projected at the dock. I’ve pencilled in a cheese break.'],
    ['Moss','Dock','HN3a BN4a HN2 HK3a HN4a HK4a HK5a SN6a SK5a SK5a SK5a SK5a','Dock forecast: 183 good widgets. I’ve pencilled in a cheese break after the twelfth bell.']
  ].map(([name,review,script,memo])=>({name,review,script,memo,orders:script.split(' ').map(([j,c,g,a])=>({
    job:({H:'hire',S:'ship',B:'build',R:'hold'})[j],pip:'PX'.includes(c),kit:'KX'.includes(c),generators:+g,align:a==='a',wrench:false
  }))}))
  if(typeof module!=='undefined')module.exports=cast
  else root.Cast=cast
})(globalThis)
