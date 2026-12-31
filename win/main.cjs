const {app,BrowserWindow,Menu}=require('electron');const path=require('path');
function mk(){const w=new BrowserWindow({width:1366,height:850,title:'مصمم 3D متعدد',autoHideMenuBar:true,webPreferences:{contextIsolation:true}});Menu.setApplicationMenu(null);w.loadFile(path.join(__dirname,'index.html'))}
app.whenReady().then(mk);app.on('window-all-closed',()=>app.quit());
