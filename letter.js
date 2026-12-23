(()=>{
  const letters={
  "en": [
    "I left home at a very young age.",
    "And wherever life took me, my mother always had the same little request.",
    "“Bring me back a scarf.”",
    "It was never anything extravagant. Just a scarf from wherever I happened to be. Something that carried the colours, the character and a little of the spirit of that place.",
    "Over the years, it became our tradition.",
    "Somewhere between unfamiliar streets, local markets and distant cities, I would find myself searching for something she would love.",
    "For a long time, I thought I was bringing a little piece of the world home to her. It took me years to understand that every time I stopped to look for a scarf, I was bringing myself a little closer to home, too.",
    "And then there was Brazil.",
    "Brazilian culture has been part of my life since childhood. It was in the music I grew up listening to, the friendships that shaped me, the way we celebrated life and the effortless beauty I found in Brazilian style.",
    "Brazil became part of who I am through the people I loved.",
    "When I finally decided to create a collection of scarves of my own, I knew exactly what I wanted them to carry.",
    "The warmth of an afternoon in São Paulo. The colours of a street market in Fortaleza. The rhythm of frevo in Recife. The quiet beauty of the Brazilian coastline.",
    "The little things that stay with you long after you leave.",
    "And so, Sol de Calçada was born.",
    "A collection of memories translated into colour, movement and fabric. A celebration of Brazilian culture, created to travel the world.",
    "My hope is that, somewhere, someone will discover one of our scarves and think of a person they love.",
    "Just as I always thought of her.",
    "For my mother, who gave me a reason to look for beauty everywhere I went.",
    "This one is for you."
  ],
  "pt": [
    "Saí de casa muito jovem.",
    "E, aonde quer que eu fosse, minha mãe sempre me fazia o mesmo pedido.",
    "“Me traz um lenço.”",
    "Era uma coisa simples. Um lenço daquele lugar, com as cores, o jeito e um pouquinho da alma de onde eu estivesse.",
    "Com o tempo, esse pedido virou uma tradição nossa.",
    "Entre ruas que eu ainda não conhecia, feiras e cidades distantes, lá estava eu à procura de alguma coisa que ela fosse amar.",
    "Por muito tempo, achei que estava levando para ela um pedacinho do mundo. Levei anos para entender que, toda vez que eu parava para escolher um lenço, também voltava um pouquinho para casa.",
    "E tinha o Brasil.",
    "A cultura brasileira faz parte da minha vida desde a infância. Estava na música que eu ouvia, nas amizades que me formaram, no nosso jeito de celebrar a vida e na beleza tão natural que eu via no jeito brasileiro de se vestir.",
    "O Brasil passou a fazer parte de mim pelas pessoas que amei.",
    "Quando decidi criar minha própria coleção de lenços, sabia exatamente o que queria que eles levassem consigo.",
    "O calor de uma tarde em São Paulo. As cores de uma feira em Fortaleza. O ritmo do frevo no Recife. A beleza tranquila do litoral brasileiro.",
    "Essas pequenas coisas que ficam com a gente muito depois da partida.",
    "Foi assim que nasceu a Sol de Calçada.",
    "Uma coleção de lembranças que ganharam cor, movimento e tecido. Uma celebração da cultura brasileira, feita para viajar pelo mundo.",
    "Espero que, em algum lugar, alguém encontre um dos nossos lenços e se lembre de uma pessoa que ama.",
    "Como eu sempre me lembrava dela.",
    "Para minha mãe, que me deu um motivo para procurar beleza por onde eu passasse.",
    "Mãe, este é para você."
  ],
  "zh": [
    "我很小就离开了家。",
    "无论我走到哪里，妈妈总有一个小小的心愿。",
    "“给我带条丝巾回来吧。”",
    "她想要的很简单。一条当地的丝巾，带着那里的色彩、风情，还有一点当地独有的气息。",
    "日子久了，这就成了我和妈妈之间的约定。",
    "走在陌生的街道上，穿过热闹的集市，到了离家很远的城市，我总会不自觉地找寻一件她会喜欢的礼物。",
    "很长一段时间，我以为自己是在把世界的一角带回家，送给她。许多年后我才明白，每一次停下来为她挑选丝巾，我也离家近了一点。",
    "还有巴西。",
    "从小，巴西文化就一直陪伴着我。它藏在我听的音乐里，在陪伴我长大的巴西朋友身上，在我们一起庆祝生活的方式里，也在巴西人穿衣时那份自在的美里。",
    "因为那些我爱的人，巴西成了我的一部分。",
    "后来，当我决定设计自己的丝巾系列时，我很清楚想把什么织进去。",
    "圣保罗午后的暖意，福塔莱萨集市上的缤纷色彩，累西腓街头弗雷沃舞的节拍，还有巴西海岸静静的美。",
    "离开很久以后，这些细微的记忆依然留在心里。",
    "Sol de Calçada 就这样诞生了。",
    "那些记忆有了颜色，有了流动的姿态，也有了织物的触感。这是献给巴西文化的一份礼物，愿它随人们走遍世界。",
    "我希望，世界的某个角落，有人偶然看到我们的丝巾，就想起了自己深爱的人。",
    "就像我总会想起她一样。",
    "献给我的母亲。因为你，无论走到哪里，我都有了寻找美的理由。",
    "妈妈，这一条，送给你。"
  ]
};
  const labels={
    collection:['创始人系列','Founder’s collection','Coleção do fundador'],
    nav:['品牌故事','Our story','Nossa história'],
    read:['读创始人的信','Read the letter','Ler a carta'],
    return:['回到故事','Back to the story','Voltar à história'],
    from:['创始人的一封信','A letter from the founder','Uma carta de quem criou a marca'],
    title:['带回一方风景。','A little piece of somewhere.','Um pedacinho de algum lugar.'],
    thought:['一条丝巾，带着旅途中的一方风景，回到你爱的人身边。','A scarf is a little piece of somewhere, carried home to someone you love.','Um lenço é um pedacinho de algum lugar que a gente traz na mala para quem ama.'],
    gift:['来自某个地方，送给特别的你。','From somewhere, to someone special.','De algum lugar, para alguém especial.'],
    campaign:['献给心中牵挂的人。','For those we carry in our hearts.','Para quem a gente leva no coração.'],
    tagline:['无论身在何处，都带着一小片巴西。','A little piece of Brazil, wherever you are.','Um pedaço do Brasil, onde você estiver.'],
    prev:['上一幕','Previous scene','Cena anterior'],next:['下一幕','Next scene','Próxima cena']
  };
  const scenes=[
    ['letter-suitcase','Me traz um lenço','#ffedcc',
      ['“给我带条丝巾回来吧。”','“Bring me back a scarf.”',''],
      ['很小的时候我就离开了家。无论我走到哪里，妈妈总有这么一个小小的心愿。','I left home at a very young age. And wherever life took me, my mother always had the same little request.','Saí de casa muito jovem. E, aonde quer que eu fosse, minha mãe sempre me fazia o mesmo pedido.'],
      ['行李箱里放着一张手写便笺和一条腰果图案的方巾。','A handwritten note and Caju de Feira tucked into an open suitcase.','Um bilhete e o lenço Caju de Feira dentro da mala aberta.']],
    ['quadra-city','Saudade','#acd5ca',
      ['想念一个人，也想念一个地方。','Missing someone, or somewhere.','Uma vontade de estar perto.'],
      ['每次停下来为妈妈挑选丝巾，哪怕隔着千山万水，我也觉得自己离家近了一点。','Every time I stopped to choose a scarf for her, I was a little closer to home.','Toda vez que eu parava para escolher um lenço para ela, voltava um pouquinho para casa.'],
      ['圣保罗球场旁的 Sol de Quadra 方巾。','Sol de Quadra beside a sunlit São Paulo court.','Sol de Quadra em uma quadra ensolarada de São Paulo.']],
    ['caju-market','Afeto','#efb79e',
      ['挑礼物时，心里想着一个人。','The joy of choosing something for someone.','O carinho de escolher um presente.'],
      ['在福塔莱萨的集市上，满眼都是色彩。选哪一种呢？我想的总是，妈妈会喜欢哪一种？','A market in Fortaleza, a hundred colours, and one question. Which one would she love?','Uma feira em Fortaleza, cem cores e uma pergunta. De qual delas a minha mãe ia gostar?'],
      ['福塔莱萨的早市上，一位女士戴着 Caju de Feira 方巾。','Caju de Feira at the morning market in Fortaleza.','Caju de Feira na feira de Fortaleza.']],
    ['frevo-city','Brasilidade','#ffcf71',
      ['我所熟悉的巴西。','The Brazil I grew up with.','O Brasil que cresceu comigo.'],
      ['从小陪伴我的巴西朋友、我们一起听的音乐，还有他们穿衣时那份自在。因为他们，巴西成了我的一部分。','It was in my Brazilian friends, the songs we listened to and the way they dressed. Brazil became part of me through the people I loved.','Estava nos amigos brasileiros da infância, nas músicas que a gente ouvia e no jeito de se vestir. O Brasil passou a fazer parte de mim pelas pessoas que amei.'],
      ['街头的 Frevo no Pé 方巾，图案来自弗雷沃舞伞。','Frevo no Pé and its painted parasols on a colourful street.','Frevo no Pé e suas sombrinhas em uma rua colorida.']],
    ['jade-city','Viagem','#ced8a2',
      ['随身带走的回忆。','What we carry home.','O que a gente leva na mala.'],
      ['海边的一抹绿，海面上的一道白。旅行结束后，总有一些颜色留在记忆里。','A strip of green along the coast. A flash of white above the water. The colours of a place can follow you home.','Uma faixa de verde no litoral. Um risco branco sobre o mar. Tem cor que volta para casa com a gente.'],
      ['海边的 Costa de Jade 方巾。','Costa de Jade by the sea.','Costa de Jade à beira-mar.']],
    ['letter-home','Para minha mãe','#f3c3a7',
      ['献给我的母亲。','For my mother.','Este é para você.'],
      ['有些旅程从告别开始。\n我们的旅程，始于一个小小的心愿。','Some journeys begin with a goodbye.\nOurs began with a little request.','Algumas viagens começam com uma despedida.\nA nossa começou com um pequeno pedido.'],
      ['一位母亲打开装有两条方巾的礼盒。','A mother opens a box of two scarves.','Uma mãe abre uma caixa com dois lenços.']]
  ];
  const $=s=>document.querySelector(s);
  const book=$('#our-story'), dialog=$('#founders-letter'), photo=$('.memoir-image img');
  const buttons=[...book.querySelectorAll('[data-turn]')];
  let page=0;
  function paint(direction=0){
    const [image,title,tone,sub,copy,alt]=scenes[page];
    book.style.setProperty('--page',tone);
    $('#memoir-name').textContent=local(...(page===5?labels.collection:labels.nav));
    $('#memoir-title').textContent=title;
    $('#memoir-sub').textContent=local(...sub);
    $('#memoir-text').textContent=local(...copy);
    $('#memoir-count').textContent='0'+(page+1)+' / 06';
    photo.src='assets/'+image+'.webp';
    photo.alt=local(...alt);
    if(direction&&!reduceMotion.matches){
      photo.animate([{clipPath:direction===1?'inset(0 0 0 100%)':'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],
        {duration:620,easing:'cubic-bezier(.19,.68,.14,1)'});
      $('.memoir-type').animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:470,easing:'ease-out'});
    }
    if(direction){
      const preload=new Image();
      preload.src='assets/'+scenes[(page+direction+scenes.length)%scenes.length][0]+'.webp';
    }
  }
  function turn(dir){page=(page+dir+scenes.length)%scenes.length;paint(dir)}
  buttons.forEach(btn=>btn.onclick=()=>turn(Number(btn.dataset.turn)));
  book.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1)}
  });
  let start;
  photo.draggable=false;
  photo.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    start=[e.clientX,e.clientY];
    photo.setPointerCapture(e.pointerId);
  };
  photo.onpointercancel=()=>{start=null};
  photo.onpointerup=e=>{
    if(!start)return;
    const dx=e.clientX-start[0],dy=e.clientY-start[1];
    start=null;
    if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy))turn(dx>0?-1:1);
  };
  function translate(){
    document.querySelectorAll('[data-letter]').forEach(node=>node.textContent=local(...labels[node.dataset.letter]));
    document.documentElement.style.setProperty('--lid-note',JSON.stringify(local(...labels.gift)));
    $('.memoir-link').title=local(...labels.nav);
    buttons.forEach((btn,i)=>btn.setAttribute('aria-label',local(...labels[i?'next':'prev'])));
    dialog.querySelector('.letter-bar button').setAttribute('aria-label',t('close'));
    $('.letter-body').replaceChildren(...letters[lang].map((p,i)=>{
      const para=document.createElement('p');
      para.textContent=p;
      if(i===2||i===9)para.className='letter-quote';
      if(i>=17)para.className='letter-dedication';
      return para;
    }));
    const home=new Image(1122,1402);
    home.alt=local(...scenes[5][5]);
    home.loading='lazy';
    home.src='assets/letter-home.webp';
    $('.letter-dedication').before(home);
    paint();
  }
  $('.open-letter').onclick=()=>{
    dialog.showModal();
    dialog.scrollTop=0;
  };
  dialog.querySelectorAll('[data-close-letter]').forEach(btn=>btn.onclick=()=>dialog.close());
  dialog.onclick=e=>{
    if(e.target!==dialog)return;
    const b=dialog.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
  };
  document.addEventListener('store:language',translate);
  translate();
})();
