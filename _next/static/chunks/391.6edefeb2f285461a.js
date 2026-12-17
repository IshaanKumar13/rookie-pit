"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[391],{8391:(e,t,i)=>{i.r(t),i.d(t,{PID:()=>v,default:()=>f});var s=i(5698),r=i(8689);function n({left:e,right:t}){var i;let a,l,d,[o,c]=(0,r.useState)(0),[u,m]=(0,r.useState)(0),h=(i=Math.max(-1,Math.min(1,t)),a=110,l=95,d=0,Array.from({length:81},()=>{let t={x:a,y:l,yaw:d};return d+=(i-e)*.02/.6,a+=1.1*(e+i)*Math.cos(d),l-=1.1*(e+i)*Math.sin(d),t}));(0,r.useEffect)(()=>{if(matchMedia("(prefers-reduced-motion: reduce)").matches)return void c(80);let e=0,t=performance.now();return e=requestAnimationFrame(function i(s){let r=Math.min(80,Math.max(0,Math.floor((s-t)/20)));c(r),r<80&&(e=requestAnimationFrame(i))}),()=>cancelAnimationFrame(e)},[e,t,u]);let p=h[o];return(0,s.jsxs)("div",{children:[(0,s.jsxs)("svg",{viewBox:"0 0 340 190",role:"img","aria-label":"Differential drive path for left "+e+" and right "+t,children:[(0,s.jsx)("rect",{width:"340",height:"190",fill:"#f2f6fb"}),(0,s.jsx)("path",{stroke:"#a8b2c9",d:"M110 0V190M0 95H340",strokeDasharray:"4 4"}),(0,s.jsx)("polyline",{points:h.slice(0,o+1).map(e=>e.x+","+e.y).join(" "),fill:"none",stroke:"#2949ae",strokeWidth:"2"}),(0,s.jsxs)("g",{transform:"translate("+p.x+","+p.y+") rotate("+-(180*p.yaw)/Math.PI+")",children:[(0,s.jsx)("rect",{x:"-16",y:"-15",width:"32",height:"30",fill:"#304cc0"}),(0,s.jsx)("path",{d:"M-14 -16H14 M-14 16H14",stroke:"#18243d",strokeWidth:"5"}),(0,s.jsx)("path",{fill:"white",d:"M9 0L-5 -8v16Z"})]})]}),(0,s.jsx)("button",{onClick:()=>m(u+1),children:"Replay drive"}),(0,s.jsxs)("p",{children:["Ideal tank drive \xb7 ",e.toFixed(2)," left / ",t.toFixed(2)," right \xb7"," ",Math.round(180*p.yaw/Math.PI),"\xb0 turn"]}),(0,s.jsx)("small",{children:"Simulated 0.60 m track. Full duty gives 1 m/s. No slip or coasting."})]})}var a=i(4857),l=i(8584),d=i(8839),o=i(6912),c=i(4750),u=i(7976);let m={"math.controller.PIDController":`public class PIDController {
   private double p,i,d,sum,previous;
   public PIDController(double p,double i,double d){this.p=p;this.i=i;this.d=d;}
   public double calculate(double measurement,double setpoint){
     double error=setpoint-measurement;
     if(i>0)sum=Math.max(-1/i,Math.min(1/i,sum+error*.02));
     double value=p*error+i*sum+d*(error-previous)/.02;
     previous=error;return value;
   }
   public void reset(){previous=0;sum=0;}
 }`,"math.controller.SimpleMotorFeedforward":`public class SimpleMotorFeedforward {
   private double s,v; public SimpleMotorFeedforward(double s,double v){this.s=s;this.v=v;}
   public double calculate(double velocity){return s*Math.signum(velocity)+v*velocity;}
 }`,"math.controller.ElevatorFeedforward":`public class ElevatorFeedforward {
   private double s,g,v; public ElevatorFeedforward(double s,double g,double v){this.s=s;this.g=g;this.v=v;}
   public double calculate(double velocity){return g+s*Math.signum(velocity)+v*velocity;}
 }`,"math.geometry.Rotation2d":`public class Rotation2d {
   private double angle;public Rotation2d(){this(0);}public Rotation2d(double radians){angle=radians;}
   public static Rotation2d fromDegrees(double deg){return new Rotation2d(Math.toRadians(deg));}
   public double getRadians(){return angle;}public double getDegrees(){return Math.toDegrees(angle);}
 }`,"math.geometry.Pose2d":`public class Pose2d{
   private double x,y;private Rotation2d r;
   public Pose2d(double x,double y,Rotation2d r){this.x=x;this.y=y;this.r=r;}
   public double getX(){return x;}public double getY(){return y;}public Rotation2d getRotation(){return r;}
 }`,"math.kinematics.ChassisSpeeds":`import edu.wpi.first.math.geometry.Rotation2d;
 public class ChassisSpeeds{
   public double vxMetersPerSecond,vyMetersPerSecond,omegaRadiansPerSecond;
   public ChassisSpeeds(double x,double y,double omega){vxMetersPerSecond=x;vyMetersPerSecond=y;omegaRadiansPerSecond=omega;}
   public static ChassisSpeeds fromFieldRelativeSpeeds(double x,double y,double o,Rotation2d r){
     double c=Math.cos(r.getRadians()),s=Math.sin(r.getRadians());
     return new ChassisSpeeds(x*c+y*s,-x*s+y*c,o);
   }
 }`,"wpilibj2.command.Subsystem":"public interface Subsystem {default void periodic(){} }","wpilibj2.command.SubsystemBase":`public abstract class SubsystemBase implements Subsystem{
   public SubsystemBase(){CommandScheduler.getInstance().registerSubsystem(this);}
   public Command runEnd(Runnable run,Runnable end){return Commands.runEnd(run,end,this);}
   public Command runOnce(Runnable run){return Commands.runOnce(run,this);}
   public Command run(Runnable run){return Commands.run(run,this);}
 }`,"wpilibj2.command.Command":`import java.util.*;
 public abstract class Command{
   private final Set<Subsystem> required=new HashSet<>();
   public void initialize(){} public void execute(){} public void end(boolean interrupted){}
   public boolean isFinished(){return false;}
   public final void addRequirements(Subsystem... systems){for(Subsystem s:systems)required.add(s);}
   public Set<Subsystem> getRequirements(){return required;}
   public void schedule(){CommandScheduler.getInstance().schedule(this);}
   public void cancel(){CommandScheduler.getInstance().cancel(this);}
 }`,"wpilibj2.command.button.CommandXboxController":`public class CommandXboxController{
   public CommandXboxController(int port){}
   public Trigger a(){return new Trigger();}
 }`,"wpilibj2.command.button.Trigger":`public class Trigger{
   public Trigger whileTrue(edu.wpi.first.wpilibj2.command.Command command){return this;}
 }`,"wpilibj2.command.Commands":`public final class Commands{
   public static Command sequence(Command... children){
     return new Command(){
       int index;
       {for(Command c:children)for(Subsystem s:c.getRequirements())addRequirements(s);}
       public void initialize(){index=0;if(children.length>0)children[0].initialize();}
       public void execute(){if(index>=children.length)return;Command c=children[index];c.execute();
         if(c.isFinished()){c.end(false);if(++index<children.length)children[index].initialize();}}
       public boolean isFinished(){return index>=children.length;}
       public void end(boolean interrupted){if(interrupted&&index<children.length)children[index].end(true);}
     };
   }
   public static Command runEnd(Runnable run,Runnable end,Subsystem... targets){
     return new Command(){{addRequirements(targets);}
       public void execute(){run.run();}public void end(boolean interrupted){end.run();}};
   }
   public static Command run(Runnable run,Subsystem... targets){return runEnd(run,()->{},targets);}
   public static Command runOnce(Runnable action,Subsystem... targets){
     return new Command(){{addRequirements(targets);}
       public void initialize(){action.run();}public boolean isFinished(){return true;}};
   }
 }`,"wpilibj2.command.CommandScheduler":`import java.util.*;
 public final class CommandScheduler{
   private static final CommandScheduler instance=new CommandScheduler();
   public static CommandScheduler getInstance(){return instance;}
   private final List<Command> active=new ArrayList<>();
   private final List<Subsystem> systems=new ArrayList<>();
   public void registerSubsystem(Subsystem... subs){for(Subsystem s:subs)if(!systems.contains(s))systems.add(s);}
   public void schedule(Command... list){
     for(Command c:list)if(!active.contains(c)){
       for(Command a:new ArrayList<>(active))
         for(Subsystem s:a.getRequirements())if(c.getRequirements().contains(s))cancel(a);
       active.add(c);c.initialize();
     }
   }
   public void cancel(Command... list){for(Command c:list)if(active.remove(c))c.end(true);}
   public void run(){
     for(Subsystem s:systems)s.periodic();
     for(Command c:new ArrayList<>(active)){c.execute();if(c.isFinished()){active.remove(c);c.end(false);}}
   }
 }`};var h=i(8488),p=i(4810);let b=(e,t)=>void 0!==e&&1e-5>Math.abs(Number(e)-t);function x({ex:e,result:t}){let[i,a]=(0,r.useState)(0),[l,d]=(0,r.useState)(0),o=e.tests[i].expected,c=Number(t[i])||0,u=126/Math.max(1,Math.abs(c),Math.abs(o));return(0,s.jsxs)(s.Fragment,{children:[(0,s.jsxs)("label",{children:["Plot case"," ",(0,s.jsx)("select",{value:i,onChange:e=>a(+e.target.value),children:e.tests.map((e,t)=>(0,s.jsx)("option",{value:t,children:t+1},t))})]}),["match","turn","drift"].includes(e.id)&&(0,s.jsx)(n,{left:Number(e.tests[i].input),right:"drift"===e.id?.8*c:c}),(0,s.jsxs)("svg",{viewBox:"0 0 340 80",role:"img","aria-label":"Output "+c+" versus expected "+o,children:[(0,s.jsx)("path",{d:"M10 40H330 M170 8v60",stroke:"#8291af"}),(0,s.jsx)("path",{d:"M"+(170+u*o)+" 6v65",stroke:"#106f43",strokeWidth:"3",strokeDasharray:"4 3"}),(0,s.jsxs)("g",{style:{transform:"translate("+(170+c*u)+"px,40px)",transition:"transform .55s"},children:[(0,s.jsx)("rect",{x:"-14",y:"-11",width:"28",height:"22",fill:"#304cc0"}),(0,s.jsx)("path",{d:"M-12 -12h9m6 0h9m-24 24h9m6 0h9",stroke:"#18243d",strokeWidth:"5"})]})]}),(0,s.jsx)("small",{children:"Blue robot = output on a scaled number line. Green = target. Center = zero."}),"Commands"===e.skill&&(0,s.jsxs)("div",{className:"note",children:[(0,s.jsx)("b",{children:"Scheduler walkthrough \xb7 normal completion"}),(0,s.jsx)("p",{children:["initialize() — reserve the subsystem","execute() — write the output","isFinished() — test the stop condition","end(false) — release ownership"][l]}),(0,s.jsx)("button",{onClick:()=>d((l+1)%4),children:3===l?"Restart":"Step forward"})]})]})}function v(){let[e,t]=(0,r.useState)(2),[i,n]=(0,r.useState)(0),[a,l]=(0,r.useState)(0),d=0,o=0,c=0,u=Array.from({length:201},(t,s)=>{c+=(1-d)*.02;let r=Math.min(8,Math.max(-8,e*(1-d)+i*c-a*o));return o+=(r-1.8*o)*.02,1.7*s+","+(170-78*(d+=.02*o))});return(0,s.jsxs)("div",{className:"note",children:[(0,s.jsx)("h3",{children:"Lift simulation"}),(0,s.jsx)("p",{children:"Settle at 1 m in four simulated seconds. Try raising P, then add damping with D."}),[["P",e,t],["I",i,n],["D",a,l]].map(([e,t,i])=>(0,s.jsxs)("label",{className:"line",children:[e," ",(0,s.jsx)("input",{type:"range",min:0,max:"P"===e?24:6,step:".1",value:t,onChange:e=>i(+e.target.value)}),t]},e)),(0,s.jsxs)("svg",{role:"img","aria-label":"Setpoint at one meter and simulated lift height",viewBox:"0 0 340 180",children:[(0,s.jsx)("path",{d:"M0 92H340",stroke:"#137140",strokeDasharray:"5 3"}),(0,s.jsx)("polyline",{points:u.join(" "),fill:"none",stroke:"#304cc0",strokeWidth:2})]}),(0,s.jsxs)("small",{children:["Green target \xb7 Blue height \xb7 Final ",d.toFixed(2)," m. Simplified damped mass with capped input."]})]})}function f({ex:e,debug:t=!1,assessment:i=!1,onResult:n}){let v=(0,r.useRef)(null),g=(0,r.useRef)(null),j=(0,r.useRef)(null),{p:y,update:w}=(0,h.DX)(),[S,C]=(0,r.useState)(),[M,R]=(0,r.useState)(!1),[k,F]=(0,r.useState)(0),P=t?e.broken:"capstone"===e.id?"":e.starter,A=(0,r.useRef)(n);function D(e){let t=g.current;t.dispatch({changes:{from:0,to:t.state.doc.length,insert:e}}),t.focus()}function L(){if(M)return;let t=g.current,s=t.state.doc.toString(),r=new Worker(u.E3+"/runner.js",{type:"module"});j.current=r,R(!0),C(void 0),n(!1);let a=setTimeout(()=>l({errors:[{message:"Run timed out. Check loop conditions or retry after the compiler downloads."}]}),3e4);function l(l){if(r.terminate(),clearTimeout(a),j.current!==r||t.state.doc.toString()!==s){j.current===r&&R(!1);return}R(!1),C(l),t.dispatch((0,o.LH)(t.state,l.errors.map(e=>{let i=t.state.doc.line(Math.max(1,Math.min(t.state.doc.lines,e.line||1))),s=Math.min(i.to,i.from+Math.max(0,(e.column||1)-1));return{from:s,to:Math.min(s+1,i.to),severity:"error",message:e.message}}))),i||w(t=>({...t,attempts:{...t.attempts,[e.id]:(t.attempts[e.id]||0)+1}})),n(e.tests.every((e,t)=>b(l.result?.[t],e.expected)),!0)}r.onmessage=e=>l(e.data),r.onerror=()=>l({errors:[{message:"This browser could not load the Java compiler. Try a current browser with WebAssembly GC or use the desktop pack."}]}),r.postMessage({...function(e){let t={};for(let[i,s]of Object.entries(m)){let r=i.startsWith("wpilibj2")?"wpilibj2.command":"math";if(!e.includes("edu.wpi.first."+r))continue;let n="edu.wpi.first."+i.slice(0,i.lastIndexOf("."));t["edu/wpi/first/"+i.replaceAll(".","/")+".java"]="package "+n+";\n"+s}return t}(s),...(0,c.l$)(e,s)})}A.current=n,(0,r.useEffect)(()=>{let e=new l.Lz({doc:P,parent:v.current,extensions:[a.oQ,(0,d.J)(),l.Lz.lineWrapping,l.Lz.contentAttributes.of({"aria-label":"Java source",spellcheck:"false",autocapitalize:"off"}),l.Lz.updateListener.of(e=>{e.docChanged&&(C(void 0),A.current(!1))})]});return g.current=e,()=>{j.current?.terminate(),j.current=null,e.destroy()}},[P]);let N=e.tests.every((e,t)=>b(S?.result?.[t],e.expected));return(0,s.jsxs)("div",{className:"java",onKeyDown:e=>{(e.ctrlKey||e.metaKey)&&"Enter"===e.key&&(e.preventDefault(),L())},children:[(0,s.jsxs)("small",{children:["Java ",u.e4.java," \xb7 WPILib ",u.e4.web," teaching subset \xb7 Local WebAssembly"]}),(0,s.jsx)("p",{children:(0,s.jsx)("code",{children:e.signature})}),e.params.length>0&&(0,s.jsxs)("table",{children:[(0,s.jsx)("thead",{children:(0,s.jsxs)("tr",{children:[(0,s.jsx)("th",{children:"Parameter"}),(0,s.jsx)("th",{children:"Meaning / units"})]})}),(0,s.jsx)("tbody",{children:e.params.map(e=>{let[t,i]=e.split(" \xb7 ");return(0,s.jsxs)("tr",{children:[(0,s.jsx)("td",{children:t}),(0,s.jsx)("td",{children:i})]},e)})})]}),(0,s.jsx)("small",{className:"phone",children:"A desktop keyboard is recommended for editing Java."}),(0,s.jsxs)("div",{className:"between",children:[(0,s.jsx)("b",{children:"Solution.java"}),(0,s.jsx)("button",{disabled:M,onClick:()=>D(P),children:"Restore starter"})]}),(0,s.jsx)("div",{className:"editor",ref:v}),(0,s.jsxs)("div",{className:"row",children:[(0,s.jsx)("button",{className:"primary",disabled:M,onClick:L,children:M?"Running…":"Run"}),(0,s.jsx)("small",{children:"Ctrl / ⌘ + Enter"}),!i&&(0,s.jsxs)("small",{children:[y.attempts[e.id]||0," attempts"]})]}),(0,s.jsxs)("div",{role:"status",children:[M&&"Compiling in this browser…",S?.errors.map((e,t)=>(0,s.jsxs)("p",{className:"error",children:[e.line?"Line "+e.line+" \xb7 ":"",e.message]},t)),S?.result&&(0,s.jsx)("p",{className:N?"success":"error",children:N?"All cases passed.":"Check the failing rows. "+(i?"":e.diagnostic)})]}),(0,s.jsxs)("table",{children:[(0,s.jsx)("thead",{children:(0,s.jsxs)("tr",{children:[(0,s.jsx)("th",{children:"Inputs"}),(0,s.jsx)("th",{children:"Expected"}),(0,s.jsx)("th",{children:"Actual"}),(0,s.jsx)("th",{children:"Result"})]})}),(0,s.jsx)("tbody",{children:e.tests.map((e,t)=>e.hidden&&!S?.result?(0,s.jsx)("tr",{children:(0,s.jsx)("td",{colSpan:4,children:"One more case revealed on run"})},t):(0,s.jsxs)("tr",{children:[(0,s.jsx)("td",{children:e.input||"()"}),(0,s.jsx)("td",{children:e.expected}),(0,s.jsx)("td",{children:S?.result?.[t]??"—"}),(0,s.jsx)("td",{children:S?.result?b(S.result[t],e.expected)?"Pass":"Fail":"—"})]},t))})]}),S?.result&&(0,s.jsx)(x,{ex:e,result:S.result}),!i&&(0,s.jsxs)("div",{children:[k<3&&(0,s.jsx)("button",{disabled:M,onClick:function(){F(k+1),2===k&&D(e.solution),w(t=>({...t,hintsUsed:{...t.hintsUsed,[e.id]:(t.hintsUsed[e.id]||0)+1},...2===k?{assisted:(0,p.Am)(t.assisted,e.id),review:{...t.review,[e.id]:Date.now()+864e5}}:{}}))},children:["Hint 1","Hint 2","Show solution \xb7 add to review"][k]}),e.hints.slice(0,k).map(e=>(0,s.jsx)("p",{children:e},e)),3===k&&(0,s.jsx)("p",{children:"Assisted \xb7 Practice again tomorrow."})]})]})}}}]);