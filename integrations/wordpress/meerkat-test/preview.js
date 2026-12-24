import {mountGamePet} from './gamepet.js';
const $=id=>document.getElementById(id);
const pet=$('gp-pet'),style=$('gp-style'),state=$('gp-state'),motion=$('gp-motion');
const preview=$('gp-preview');
let widget;
function render(){
  if(!widget){
    widget=mountGamePet({version:1,siteId:'onegame-meerkat-test',name:'Suricate',pack:pet.value,avatarStyle:style.value,enabled:true,floating:true,width:340,showStats:true,showActions:true,startMinimized:false,accent:'#d87a43',theme:'auto'},preview,true);
  }
  widget.setAttribute('avatar-pack',pet.value);
  widget.setAttribute('avatar-style',style.value);
  widget.setAttribute('preview-mood',state.value);
  widget.toggleAttribute('allow-preview-motion',motion.checked);
  $('gp-status').textContent=pet.selectedOptions[0].text+' · '+style.selectedOptions[0].text+' · '+state.selectedOptions[0].text+' · animation illustrée, progression non enregistrée';
}
for(const control of [pet,style,state,motion])control.addEventListener('change',render);
render();
