// Flat dimensions in cm. Reference sizes come from the factory brief, the
// original Costa de Jade and Serra Verde notes. Compact winter sizes and both
// revised Neblina sizes are working proposals. No sample is approved yet.
const fittingSizes={
  summer:{small:[35,35],large:[55,55]},
  garoa:{compact:[105,29],standard:[125,36]},
  vitrine:{compact:[155,28],standard:[185,35]},
  neblina:{compact:[135,18],standard:[155,22]},
  serra:{compact:[150,23],standard:[175,28]}
};
function initialSize(item){
  return item.season==='summer'?'large':item.id==='neblina'?'compact':'standard';
}
function flatSize(item,size){
  return (fittingSizes[item.id]||fittingSizes.summer)[size];
}
function sizeText(item,size){
  const proposal=item.season==='winter'&&(item.id==='neblina'||size==='compact');
  return (proposal?'≈ ':'')+flatSize(item,size).join(' × ')+(lang==='zh'?' 厘米':' cm');
}
