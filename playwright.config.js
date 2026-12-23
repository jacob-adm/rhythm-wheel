const {defineConfig}=require('@playwright/test');
const view={width:1200,height:1400};
module.exports=defineConfig({testDir:'tests',timeout:60000,fullyParallel:true,workers:process.env.CI?2:6,retries:0,reporter:'list',use:{viewport:view},projects:[
 {name:'chrome',use:{channel:'chrome',launchOptions:{args:['--autoplay-policy=no-user-gesture-required']}}},
 {name:'firefox',use:{browserName:'firefox',launchOptions:{firefoxUserPrefs:{'media.autoplay.default':0,'media.autoplay.blocking_policy':0}}}},
 {name:'webkit',use:{browserName:'webkit'}}]});
