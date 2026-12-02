// Pixel portraits for clients (16×16, original). Templates + per-client colours.
(function(){
const T0=1;const T={
 hijab:['................','.....OOOOOO.....','....OHHHHHHO....','...OHHHHHHHHO...','..OHHHSSSSHHHO..','..OHHSSSSSSHHO..','..OHSSESSESSHO..','..OHSBSSSSBSHO..','..OHSSSMMSSSHO..','..OHHSSSSSSHHO..','.OHHHHssssHHHHO.','.OHHHHHHHHHHHHO.','OHHHHCCCCCCHHHHO','OhHHCCCCCCCCHHhO','OCCCCCCCCCCCCCCO','OCCCCCCCCCCCCCCO'],
 ghutra:['................','....OOOOOOOO....','...OAAAAAAAAO...','..OHHHHHHHHHHO..','..OHHSSSSSSHHO..','..OHSSSSSSSSHO..','..OHSSESSESSHO..','..OHSSSSSSSSHO..','..OHSDSMMSDSHO..','..OHSDDDDDDSHO..','.OHHHsDDDDsHHHO.','.OHHHHssssHHHHO.','OHHHHHWWWWHHHHHO','OHHHHWWWWWWHHHHO','OHHHWWWWWWWWHHHO','OWWWWWWWWWWWWWWO'],
 chef:['....OOOOOOOO....','...OWWWWWWWWO...','..OWWWWWWWWWWO..','..OWWWWWWWWWWO..','...OWWWWWWWWO...','...OKKKKKKKKO...','..OKSSSSSSSSKO..','..OSSSESSESSSO..','..OSSBSSSSBSSO..','..OSSSSMMSSSSO..','...OSSSSSSSSO...','....OssssssO....','..OOCWWWWWWCOO..','.OCCCWWWWWWCCCO.','OCCCCWWWWWWCCCCO','OCCCCWWWWWWCCCCO'],
 cat:['................','..O..........O..','.OHO........OHO.','.OHHO......OHHO.','.OHHHOOOOOOHHHO.','.OHHHhHHhHHhHHO.','OHHHHHHHHHHHHHHO','OHHEEHHHHHHEEHHO','OHHEWHHHHHHEWHHO','OHHHHHHBBHHHHHHO','OHBBHHHMMHHHBBHO','.OHHHHHHHHHHHHO.','..OHHHHHHHHHHO..','...OOHHHHHHOO...','....OCCCCCCO....','.....OOOOOO.....'],
 police:['....OOOOOOOO....','...OPPPPPPPPO...','..OPPPPYYPPPPO..','..OPPPPPPPPPPO..','.OOOOOOOOOOOOOO.','...OSSSSSSSSO...','..OSSSSSSSSSSO..','..OSSSESSESSSO..','..OSSSSSSSSSSO..','..OSSDDMMDDSSO..','...OSSSSSSSSO...','....OssssssO....','..OOPPPWWPPPOO..','.OPPPPPWWPPPPPO.','OPPYPPPWWPPPPPPO','OPPPPPPWWPPPPPPO'],
 hair:['................','....OOOOOOOO....','...OKKKKKKKKO...','..OKKKKKKKKKKO..','..OKKSSSSSSKKO..','..OKSSSSSSSSKO..','..OSSSESSESSSO..','..OSSSSSSSSSSO..','..OSSBSSSSBSSO..','..OSSSSMMSSSSO..','...OSSSSSSSSO...','....OssssssO....','..OOCCCCCCCCOO..','.OCCCCCCCCCCCCO.','OCCCCCCCCCCCCCCO','OCCCCCCCCCCCCCCO']
};
function shade(hex,k){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;r=Math.round(r*k);g=Math.round(g*k);b=Math.round(b*k);return '#'+[r,g,b].map(v=>Math.max(0,Math.min(255,v)).toString(16).padStart(2,'0')).join('')}
function AVATAR(a,opts={}){
 const t=T[a.t].map(r=>r.split(''));
 if(!a.beard)t.forEach(r=>r.forEach((c,i)=>{if(c==='D')r[i]='S'}));
 if(a.mus&&a.t==='ghutra'){t[8][6]='D';t[8][9]='D'}
 if(a.glasses){[4,5,7,8,10,11].forEach(i=>{if(t[6][i]!=='O')t[6][i]='G'})}
 if(a.steth){[[13,5],[14,5],[14,6],[15,7],[13,10],[14,10],[14,9]].forEach(([y,x])=>t[y][x]='T')}
 const P={O:'#392F40',E:'#2A2230',G:'#392F40',S:a.skin||'#E9B98F',s:shade(a.skin||'#E9B98F',.85),B:'#E79AA9',M:'#9C4A5E',H:a.h||'#FDF8EE',h:shade(a.h||'#FDF8EE',.8),A:'#2A2230',C:a.c||'#76528B',W:'#FDF8EE',K:a.k||'#3A2A22',D:a.k||'#3A2A22',T:'#5A6C78',P:'#2C3E64',Y:'#E2C478'};
 let s=opts.nobg?'':`<rect width="16" height="16" fill="${a.bg||'#E9DDF3'}"/>`;
 t.forEach((r,y)=>r.forEach((c,x)=>{if(c==='.')return;let f=P[c];if(c==='H'&&a.red)f=(x+y)%2?'#C8323C':'#FDF8EE';s+=`<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${f}"/>`}));
 return `<svg viewBox="0 0 16 16" shape-rendering="crispEdges" class="${opts.cls||'avs'}" aria-hidden="true">${s}</svg>`;
}
window.AVATAR=AVATAR;
})();
