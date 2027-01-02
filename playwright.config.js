const {defineConfig}=require('@playwright/test');
const view={width:1200,height:1400};
const chromium={launchOptions:{args:['--autoplay-policy=no-user-gesture-required']}};
// Google Chrome cannot be installed here for ARM64 Linux, so the tests take Playwright's Chromium there.
const armLinux=process.platform==='linux'&&process.arch==='arm64';
module.exports=defineConfig({testDir:'tests',timeout:60000,fullyParallel:true,workers:process.env.CI?2:6,retries:0,reporter:'list',use:{viewport:view},projects:[
 armLinux?{name:'chromium',use:{browserName:'chromium',...chromium}}:{name:'chrome',use:{channel:'chrome',...chromium}},
 ...(process.platform==='win32'?[{name:'edge',use:{channel:'msedge',...chromium}}]:[]),
 {name:'firefox',use:{browserName:'firefox',launchOptions:{firefoxUserPrefs:{'media.autoplay.default':0,'media.autoplay.blocking_policy':0}}}},
 {name:'webkit',use:{browserName:'webkit'}}]});
