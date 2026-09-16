const eventEmitter=require('events');
class Button extends eventEmitter{}
const button =new button();
button.on('click',()=>{
    console.log('Button clicked!');
});

button.on('mouseover',()=>{
    console.log('Mouse is over button!');
});

button.emit('click');
button.emit('mouseover');

