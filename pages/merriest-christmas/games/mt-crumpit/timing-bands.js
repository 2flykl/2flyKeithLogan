export const meterPatterns=[
 [[.17,'red'],[.42,'gold'],[.58,'green'],[.83,'gold'],[1,'red']],
 [[.12,'red'],[.29,'green'],[.65,'gold'],[.79,'red'],[.95,'gold'],[1,'red']],
 [[.1,'red'],[.3,'gold'],[.45,'green'],[.55,'red'],[.74,'gold'],[.88,'green'],[1,'red']],
 [[.13,'red'],[.47,'gold'],[.59,'red'],[.69,'gold'],[.9,'green'],[1,'red']]
];
export function meterBand(pattern,cursor){
 return meterPatterns[pattern].find(([end])=>cursor<end)?.[1]??'red';
}
export const meterPaint=meterPatterns.map(bands=>{
 const colors={red:'#d74860',gold:'#e5b44d',green:'#45d997'};
 let start=0;return 'linear-gradient(90deg,'+bands.map(([end,color])=>{
 const stop=colors[color]+' '+start+'% '+Math.round(end*100)+'%';start=Math.round(end*100);return stop;
 }).join(',')+')';
});
