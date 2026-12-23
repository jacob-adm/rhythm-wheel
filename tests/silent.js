// The tests press Play many times in hidden browsers. This keeps the sound inside the browser, where the
// tests can measure it, and sends silence to the speakers. Every test file takes `test` from here.
const {test:base,expect}=require('@playwright/test');
exports.expect=expect;
exports.test=base.extend({context:async({context},use)=>{
 await context.addInitScript(()=>{
  const connect=AudioNode.prototype.connect,mutes=new WeakMap();
  AudioNode.prototype.connect=function(to,...rest){
   if(to!==this.context.destination)return connect.call(this,to,...rest);
   let mute=mutes.get(this.context);
   if(!mute){mute=this.context.createGain();mute.gain.value=0;connect.call(mute,to);window.__speakers=this.context.createAnalyser();connect.call(mute,window.__speakers);mutes.set(this.context,mute)}
   connect.call(this,mute,...rest);return to};
 });
 await use(context)}});
