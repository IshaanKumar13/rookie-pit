(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[448,3780],{448:(e,t,s)=>{"use strict";s.r(t),s.d(t,{PID:()=>F,default:()=>T});var r=s(5698),i=s(3824),a=s(2004),n=s(1773),l=s(227),o=s(5487),d=s(6838),c=s(4190),u=s(9249),h=s.n(u),m=s(8689);function p({left:e,right:t}){var s;let i,a,n,[l,o]=(0,m.useState)(0),[d,c]=(0,m.useState)(0),u=(s=Math.max(-1,Math.min(1,t)),i=110,a=95,n=0,Array.from({length:81},()=>{let t={x:i,y:a,yaw:n};return n+=(s-e)*.02/.6,i+=1.1*(e+s)*Math.cos(n),a-=1.1*(e+s)*Math.sin(n),t}));(0,m.useEffect)(()=>{if(matchMedia("(prefers-reduced-motion: reduce)").matches)return void o(80);let e=0,t=performance.now();return e=requestAnimationFrame(function s(r){let i=Math.min(80,Math.max(0,Math.floor((r-t)/20)));o(i),i<80&&(e=requestAnimationFrame(s))}),()=>cancelAnimationFrame(e)},[e,t,d]);let h=u[l];return(0,r.jsxs)("div",{children:[(0,r.jsxs)("svg",{viewBox:"0 0 340 190",role:"img","aria-label":"Differential drive path for left "+e+" and right "+t,children:[(0,r.jsx)("rect",{width:"340",height:"190",fill:"var(--canvas)"}),(0,r.jsx)("path",{stroke:"var(--strong)",d:"M110 0V190M0 95H340",strokeDasharray:"4 4"}),(0,r.jsx)("polyline",{points:u.slice(0,l+1).map(e=>e.x+","+e.y).join(" "),fill:"none",stroke:"var(--primary)",strokeWidth:"2"}),(0,r.jsxs)("g",{transform:"translate("+h.x+","+h.y+") rotate("+-(180*h.yaw)/Math.PI+")",children:[(0,r.jsx)("rect",{x:"-16",y:"-15",width:"32",height:"30",fill:"var(--primary)"}),(0,r.jsx)("path",{d:"M-14 -16H14 M-14 16H14",stroke:"var(--ink)",strokeWidth:"5"}),(0,r.jsx)("path",{fill:"white",d:"M9 0L-5 -8v16Z"})]})]}),(0,r.jsx)("button",{onClick:()=>c(d+1),children:"Replay drive"}),(0,r.jsxs)("p",{children:["Ideal tank drive \xb7 ",e.toFixed(2)," left / ",t.toFixed(2)," right \xb7"," ",Math.round(180*h.yaw/Math.PI),"\xb0 turn"]}),(0,r.jsx)("small",{children:"Simulated 0.60 m track. Full duty gives 1 m/s. No slip or coasting."})]})}var b=s(6724),x=s(9781),g=s(4159),f=s(5485),v=s(6912),j=s(1229),y=s(1622),w=s(8584);let k=[(0,w.$K)(),(0,w.Wu)(),(0,b.Lv)({markerDOM:function(e){let t=document.createElement("span");t.title=e?"Fold line":"Unfold line";let s=document.createElementNS("http://www.w3.org/2000/svg","svg");s.setAttribute("viewBox","0 0 16 16"),s.setAttribute("width","16"),s.setAttribute("height","16"),s.setAttribute("aria-hidden","true"),s.style.verticalAlign="middle";let r=document.createElementNS(s.namespaceURI,"path");return r.setAttribute("d",e?"M3.5 6 8 10.5 12.5 6":"M6 3.5 10.5 8 6 12.5"),r.setAttribute("fill","none"),r.setAttribute("stroke","currentColor"),r.setAttribute("stroke-width","1.5"),s.append(r),t.append(s),t}}),(0,f.b6)(),(0,w.N$)(),(0,w.VH)(),(0,w.A)(),y.$t.allowMultipleSelections.of(!0),(0,b.WD)(),(0,b.SG)(),(0,g.wm)(),(0,g.yU)(),(0,w.D4)(),(0,w.HJ)(),(0,w.dz)(),(0,j.gN)(),w.w4.of([...g.Bc,...f.pw,...j.Eo,...f.cL,...b.f7,...g.OO,...v.$w])];var C=s(8839),M=s(4750),S=s(7976);let R={"math.MathUtil":`public final class MathUtil {
    public static double clamp(double x, double min, double max) {
      return Math.max(min, Math.min(max, x));
    }
    public static double applyDeadband(double x, double threshold) {
      if (Math.abs(x) <= threshold) return 0.0;
      return Math.copySign((Math.abs(x) - threshold) / (1.0 - threshold), x);
    }
  }`,"math.kinematics.DifferentialDriveOdometry":`import edu.wpi.first.math.geometry.*;
  public class DifferentialDriveOdometry {
    private Pose2d pose;
    private double previous, offset;

    public DifferentialDriveOdometry(Rotation2d gyro, double left, double right, Pose2d start) {
      pose = start;
      previous = (left + right) / 2.0;
      offset = start.getRotation().getRadians() - gyro.getRadians();
    }

    public Pose2d update(Rotation2d gyro, double left, double right) {
      double mean = (left + right) / 2.0;
      double heading = gyro.getRadians() + offset;
      double delta = heading - pose.getRotation().getRadians();
      double half = Math.atan2(Math.sin(delta), Math.cos(delta)) / 2.0;
      double chord = (mean - previous) * (Math.abs(half) < 1e-9 ? 1.0 : Math.sin(half) / half);
      previous = mean;
      pose = new Pose2d(pose.getX() + chord * Math.cos(heading - half),
                        pose.getY() + chord * Math.sin(heading - half), new Rotation2d(heading));
      return pose;
    }
  }`,"wpilibj.smartdashboard.SendableChooser":`import java.util.*;
  public class SendableChooser<T> {
    private final Map<String,T> options = new HashMap<>();
    private String fallback;

    public void setDefaultOption(String key, T value) {
      fallback = key;
      addOption(key, value);
    }
    public void addOption(String key, T value) { options.put(key, value); }
    // There is no connected dashboard in the browser lab.
    public T getSelected() { return options.get(fallback); }
  }`,"math.controller.PIDController":`public class PIDController {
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
 }`,"wpilibj2.command.Subsystem":"public interface Subsystem {default void periodic(){} default void simulationPeriodic(){} }","wpilibj2.command.SubsystemBase":`public abstract class SubsystemBase implements Subsystem{
   public SubsystemBase(){CommandScheduler.getInstance().registerSubsystem(this);}
   public void setDefaultCommand(Command command) {
     CommandScheduler.getInstance().setDefaultCommand(this, command);
   }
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
   private final Map<Subsystem,Command> defaults = new LinkedHashMap<>();
   public void setDefaultCommand(Subsystem target, Command command) {
     if (!command.getRequirements().contains(target)) throw new IllegalArgumentException();
     defaults.put(target, command);
   }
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
     // A default gets scheduled at the end of the first free tick.
     for (Subsystem target : defaults.keySet()) {
       boolean free = true;
       for (Command c : active) if (c.getRequirements().contains(target)) free = false;
       if (free) schedule(defaults.get(target));
     }
   }
 }`};var A=s(9165),_=s(4810);let D=(0,b.y9)(b.cr.define([{tag:[x._A.keyword,x._A.typeName],color:"var(--primary)",fontWeight:"600"},{tag:[x._A.string,x._A.number,x._A.bool],color:"var(--success)"},{tag:x._A.comment,color:"var(--secondary)"},{tag:x._A.invalid,color:"var(--error)"}])),N=(e,t)=>void 0!==e&&1e-5>Math.abs(Number(e)-t);function P({ex:e,result:t}){let[s,i]=(0,m.useState)(0),[a,n]=(0,m.useState)(0),l=e.tests[s].expected,o=Number(t[s])||0,d=126/Math.max(1,Math.abs(o),Math.abs(l));return(0,r.jsxs)(r.Fragment,{children:[(0,r.jsxs)("label",{children:["Plot case"," ",(0,r.jsx)("select",{value:s,onChange:e=>i(+e.target.value),children:e.tests.map((e,t)=>(0,r.jsx)("option",{value:t,children:t+1},t))})]}),["match","turn","drift"].includes(e.id)&&(0,r.jsx)(p,{left:Number(e.tests[s].input),right:"drift"===e.id?.8*o:o}),(0,r.jsxs)("svg",{viewBox:"0 0 340 80",role:"img","aria-label":"Output "+o+" versus expected "+l,children:[(0,r.jsx)("path",{d:"M10 40H330 M170 8v60",stroke:"var(--strong)"}),(0,r.jsx)("path",{d:"M"+(170+d*l)+" 6v65",stroke:"var(--success)",strokeWidth:"3",strokeDasharray:"4 3"}),(0,r.jsxs)("g",{style:{transform:"translate("+(170+o*d)+"px,40px)"},children:[(0,r.jsx)("rect",{x:"-14",y:"-11",width:"28",height:"22",fill:"var(--primary)"}),(0,r.jsx)("path",{d:"M-12 -12h9m6 0h9m-24 24h9m6 0h9",stroke:"var(--ink)",strokeWidth:"5"})]})]}),(0,r.jsx)("small",{children:"Blue robot = output on a scaled number line. Green = target. Center = zero."}),"Commands"===e.skill&&(0,r.jsxs)("div",{className:"note",children:[(0,r.jsx)("b",{children:"Scheduler walkthrough \xb7 normal completion"}),(0,r.jsx)("p",{children:["initialize() — reserve the subsystem","execute() — write the output","isFinished() — test the stop condition","end(false) — release ownership"][a]}),(0,r.jsx)("button",{onClick:()=>n((a+1)%4),children:3===a?"Restart":"Step forward"})]})]})}function F(){let[e,t]=(0,m.useState)(2),[s,i]=(0,m.useState)(0),[a,n]=(0,m.useState)(0),l=0,o=0,d=0,c=Array.from({length:201},(t,r)=>{if(0===r)return l;d+=(1-l)*.02;let i=Math.min(8,Math.max(-8,e*(1-l)+s*d-a*o));return o+=(i-1.8*o)*.02,l+=.02*o}),u=Math.max(1.2,Math.ceil(5*Math.max(...c))/5),h=Math.min(0,Math.floor(5*Math.min(...c))/5),p=e=>162-(e-h)*121/(u-h);return(0,r.jsxs)("div",{className:"note",children:[(0,r.jsx)("h3",{children:"Lift simulation"}),(0,r.jsx)("p",{children:"Settle at 1 m in four simulated seconds. Try raising P, then add damping with D."}),[["P",e,t],["I",s,i],["D",a,n]].map(([e,t,s])=>(0,r.jsxs)("label",{className:"line",children:[e," ",(0,r.jsx)("input",{type:"range",min:0,max:"P"===e?24:6,step:".1",value:t,onChange:e=>s(+e.target.value)}),t]},e)),(0,r.jsxs)("svg",{role:"img","aria-label":"Setpoint at one meter and simulated lift height",viewBox:"0 0 360 203",fontSize:"12",fill:"currentColor",children:[(0,r.jsx)("text",{x:"4",y:"16",children:"Height (m)"}),(0,r.jsx)("path",{d:"M92 12H119",stroke:"var(--success)",strokeWidth:"2",strokeDasharray:"5 3"}),(0,r.jsx)("text",{x:"124",y:"16",children:"Target"}),(0,r.jsx)("path",{d:"M193 12H220",stroke:"var(--primary)",strokeWidth:"2"}),(0,r.jsx)("text",{x:"225",y:"16",children:"Lift height"}),[0,1,2,3,4].map(e=>{let t=h+(u-h)*e/4;return(0,r.jsxs)("g",{children:[(0,r.jsx)("path",{d:`M${41+76*e} 41V165M37 ${p(t)}H345`,stroke:"var(--border)"}),(0,r.jsx)("text",{textAnchor:"middle",x:41+76*e,y:"179",children:e}),(0,r.jsx)("text",{textAnchor:"end",x:"34",y:p(t)+4,children:Number(t.toFixed(2))})]},e)}),(0,r.jsx)("path",{d:"M41 41V162H345",stroke:"currentColor",fill:"none"}),(0,r.jsx)("text",{x:"193",y:"197",textAnchor:"middle",children:"Time (s)"}),(0,r.jsx)("path",{d:"M41 "+p(1)+"H345",stroke:"var(--success)",strokeWidth:"2",strokeDasharray:"5 3"}),(0,r.jsx)("polyline",{points:c.map((e,t)=>41+304*t/200+","+p(e)).join(" "),fill:"none",stroke:"var(--primary)",strokeWidth:2})]}),(0,r.jsxs)("small",{children:["Green target \xb7 Blue height \xb7 Final ",l.toFixed(2)," m. Simplified damped mass with capped input."]})]})}function T({ex:e,debug:t=!1,assessment:s=!1,initialCode:c,onCodeChange:u,renderLab:p,onResult:b}){let x=(0,m.useRef)(null),g=(0,m.useRef)(null),f=(0,m.useRef)(null),{p:j,update:y}=(0,A.DX)(),[F,O]=(0,m.useState)(),[W,q]=(0,m.useState)(!1),[H,z]=(0,m.useState)(!1),[J,B]=(0,m.useState)(0),$=t?e.broken:"capstone"===e.id?"":e.starter,U=(0,m.useRef)(c),X=(0,m.useRef)({onResult:b,onCodeChange:u});function G(e){let t=g.current;t.dispatch({changes:{from:0,to:t.state.doc.length,insert:e}}),t.focus()}function K(){if(!g.current||H)return;let t=g.current,r=t.state.doc.toString(),i=new Worker(S.E3+"/runner.js",{type:"module"});f.current=i,z(!0),O(void 0),b(!1);let a=setTimeout(()=>n({errors:[{message:"Run timed out. Check loop conditions or retry after the compiler downloads."}]}),3e4);function n(n){if(i.terminate(),clearTimeout(a),f.current!==i||t.state.doc.toString()!==r){f.current===i&&z(!1);return}z(!1),O(n),t.dispatch((0,v.LH)(t.state,n.errors.map(e=>{let s=t.state.doc.line(Math.max(1,Math.min(t.state.doc.lines,e.line||1))),r=Math.min(s.to,s.from+Math.max(0,(e.column||1)-1));return{from:r,to:Math.min(r+1,s.to),severity:"error",message:e.message}}))),s||y(t=>({...t,attempts:{...t.attempts,[e.id]:(t.attempts[e.id]||0)+1}})),b(e.tests.every((e,t)=>N(n.result?.[t],e.expected)),!0)}i.onmessage=e=>n(e.data),i.onerror=()=>n({errors:[{message:"This browser could not load the Java compiler. Try a current browser with WebAssembly GC or use the desktop pack."}]}),i.postMessage({...function(e){let t={};for(let[s,r]of Object.entries(R)){let i=s.startsWith("wpilibj2")?"wpilibj2.command":s.startsWith("wpilibj.")?"wpilibj.smartdashboard":"math";if(!e.includes("edu.wpi.first."+i))continue;let a="edu.wpi.first."+s.slice(0,s.lastIndexOf("."));t["edu/wpi/first/"+s.replaceAll(".","/")+".java"]="package "+a+";\n"+r}return t}(r),...(0,M.l$)(e,r)})}X.current={onResult:b,onCodeChange:u},(0,m.useEffect)(()=>{let e=new w.Lz({doc:U.current??$,parent:x.current,extensions:[k,(0,C.J)(),D,w.Lz.lineWrapping,w.Lz.contentAttributes.of({"aria-label":"Java source",spellcheck:"false",autocapitalize:"off"}),w.Lz.updateListener.of(e=>{e.docChanged&&(O(void 0),X.current.onResult(!1),X.current.onCodeChange?.(e.state.doc.toString()))})]});return e.scrollDOM.tabIndex=0,e.scrollDOM.setAttribute("role","region"),e.scrollDOM.setAttribute("aria-label","Java editor scroll area"),g.current=e,q(!0),()=>{f.current?.terminate(),f.current=null,e.destroy()}},[$]);let V=e.tests.every((e,t)=>N(F?.result?.[t],e.expected)),Y=j.attempts[e.id]??0,Z=p?Math.min(j.hintsUsed[e.id]??0,e.hints.length):Math.min(J,e.hints.length),Q=Z===e.hints.length&&(!p||Y>=2),ee=J>e.hints.length;function et(){let t=Z===e.hints.length;B(Z+1),t&&G(e.solution),y(s=>({...s,hintsUsed:{...s.hintsUsed,[e.id]:(s.hintsUsed[e.id]||0)+1},...t?{assisted:(0,_.Am)(s.assisted,e.id),review:{...s.review,[e.id]:Date.now()+864e5}}:{}}))}let es=(0,r.jsxs)(r.Fragment,{children:[(0,r.jsx)("p",{children:(0,r.jsxs)("strong",{children:[Z," of ",e.hints.length," hints revealed"]})}),e.hints.slice(0,Z).map((e,t)=>(0,r.jsxs)("p",{children:[(0,r.jsxs)("strong",{children:["Hint ",t+1]}),(0,r.jsx)("br",{}),e]},t)),Z<e.hints.length&&(0,r.jsxs)(i.$n,{disabled:H,onClick:et,children:["Show hint ",Z+1]})]}),er=ee?(0,r.jsxs)(r.Fragment,{children:[(0,r.jsx)("p",{role:"status",children:"Assisted \xb7 Practice again tomorrow."}),p&&(0,r.jsx)(i.NG,{children:e.solution})]}):(0,r.jsxs)(r.Fragment,{children:[!Q&&(0,r.jsxs)(r.Fragment,{children:[(0,r.jsxs)("p",{className:h().lock,children:[(0,r.jsx)(n.kW,{state:"Locked"}),"Run the tests twice and reveal both hints to unlock the solution."]}),(0,r.jsxs)("p",{children:[Math.min(Y,2)," of 2 runs \xb7 ",Z," of 2 hints"]})]}),(0,r.jsx)("p",{children:"Showing the solution replaces your code, marks this exercise as assisted and adds it to tomorrow’s review."}),(0,r.jsx)(i.$n,{disabled:H||!Q,onClick:et,children:"Show solution"})]}),ei=(0,r.jsxs)(r.Fragment,{children:[(0,r.jsx)(i.NG,{children:e.signature}),e.params.length>0&&(0,r.jsxs)(i.XI,{"aria-label":"Method parameters",children:[(0,r.jsx)("thead",{children:(0,r.jsxs)("tr",{children:[(0,r.jsx)("th",{scope:"col",children:"Parameter"}),(0,r.jsx)("th",{scope:"col",children:"Meaning / units"})]})}),(0,r.jsx)("tbody",{children:e.params.map(e=>{let[t,s]=e.split(" \xb7 ");return(0,r.jsxs)("tr",{children:[(0,r.jsx)("th",{scope:"row",children:(0,r.jsx)("code",{children:t})}),(0,r.jsx)("td",{children:s})]},e)})})]})]}),ea=(0,r.jsxs)("div",{className:h().workspace,onKeyDownCapture:e=>{(e.ctrlKey||e.metaKey)&&"Enter"===e.key&&(e.preventDefault(),e.stopPropagation(),K())},children:[(0,r.jsx)("small",{className:"phone",children:"A desktop keyboard is recommended for editing Java."}),(0,r.jsxs)("div",{className:h().file,children:[(0,r.jsxs)("strong",{children:[(0,r.jsx)(l.A,{...L}),"Solution.java"]}),(0,r.jsxs)("small",{children:["Java ",S.e4.java," \xb7 WPILib ",S.e4.web," teaching subset"]})]}),(0,r.jsx)("div",{className:"editor "+h().editor,ref:x}),(0,r.jsxs)("div",{className:h().toolbar,children:[(0,r.jsxs)(i.$n,{variant:"primary",disabled:!W||H,onClick:K,"aria-keyshortcuts":"Control+Enter Meta+Enter",children:[(0,r.jsx)(o.A,{...L}),H?"Running…":"Run tests"]}),(0,r.jsxs)(i.$n,{disabled:!W||H,onClick:()=>G($),title:"Restore starter code",children:[(0,r.jsx)(d.A,{...L}),"Reset"]}),(0,r.jsx)("small",{children:"Ctrl / ⌘ + Enter"}),!s&&(0,r.jsxs)("small",{children:[Y," ",1===Y?"attempt":"attempts"]})]}),(0,r.jsxs)("div",{role:"status",children:[H&&"Compiling in this browser…",F?.errors.map((e,t)=>(0,r.jsxs)("p",{className:"error",children:[e.line?"Line "+e.line+" \xb7 ":"",e.message]},t)),F?.result&&(0,r.jsx)("p",{className:V?"success":"error",children:V?"All cases passed.":"Check the failing rows. "+(s?"":"drift"===e.id?"Use the Hints tab if you’re stuck.":e.diagnostic)})]}),(0,r.jsx)(a.tU,{label:"Console",tabs:[{label:"Test results",panel:(0,r.jsx)(I,{ex:e,result:F?.result})},{label:"Output",panel:F?.result?(0,r.jsxs)(r.Fragment,{children:[(0,r.jsx)(i.NG,{children:e.tests.map((t,s)=>`${e.method}(${t.input}) = ${E(e,F.result[s])}`).join("\n")}),!e.returnsBoolean&&(0,r.jsx)(P,{ex:e,result:F.result})]}):(0,r.jsx)("p",{children:F?.errors.length?"Resolve the error above and run the tests again.":"Run the tests to see the returned values and simulation."})}]})]});return p?p({method:ei,hints:es,solution:er,editor:ea}):(0,r.jsxs)(r.Fragment,{children:[ei,ea,!s&&(0,r.jsxs)("div",{className:h().help,children:[es,Q&&er]})]})}let L={size:20,strokeWidth:1.5,"aria-hidden":!0};function E(e,t){return e.returnsBoolean&&void 0!==t&&Number.isFinite(+t)?String(1==+t):t??"—"}function I({ex:e,result:t}){return(0,r.jsxs)(i.XI,{className:h().results,"aria-label":"Test cases",children:[(0,r.jsx)("thead",{children:(0,r.jsxs)("tr",{children:[(0,r.jsx)("th",{scope:"col",children:"Inputs"}),(0,r.jsx)("th",{scope:"col",children:"Expected"}),(0,r.jsx)("th",{scope:"col",children:"Actual"}),(0,r.jsx)("th",{scope:"col",children:"Status"})]})}),(0,r.jsx)("tbody",{children:e.tests.map((s,i)=>{if(s.hidden&&!t)return(0,r.jsx)("tr",{children:(0,r.jsx)("td",{colSpan:4,children:"Run the tests to reveal this case."})},i);let a=t?.[i],l=N(a,s.expected);return(0,r.jsxs)("tr",{children:[(0,r.jsx)("td",{children:(0,r.jsx)("code",{children:s.input||"()"})}),(0,r.jsx)("td",{children:(0,r.jsx)("code",{children:E(e,s.expected)})}),(0,r.jsx)("td",{children:(0,r.jsx)("code",{children:E(e,a)})}),(0,r.jsx)("td",{children:t?l?(0,r.jsx)(n.kW,{state:"Complete"}):(0,r.jsxs)("span",{className:"error "+h().failure,children:[(0,r.jsx)(c.A,{...L}),e.returnsBoolean?"Check the branch conditions.":function(e,t){if(void 0===e)return"The method returned no value.";if("error"===e)return"The method threw an exception.";let s=Number(e);return Number.isFinite(s)?s*t<0?"The result has the opposite sign.":0===s?"This input needs a nonzero result.":s>t?"The result is above the target.":"The result is below the target.":"The result must be a finite number."}(a,s.expected)]}):(0,r.jsx)(n.kW,{state:"Not started"})})]},i)})})]})}},1194:(e,t,s)=>{Promise.resolve().then(s.bind(s,2830))},2830:(e,t,s)=>{"use strict";s.d(t,{Lab:()=>g});var r=s(5698),i=s(3824),a=s(8689),n=s(448),l=s(2004),o=s(1773),d=s(4328),c=s.n(d),u=s(4907),h=s(1700),m=s(4750),p=s(4810),b=s(9165);function x({children:e}){let[t,s]=(0,a.useState)(39),i=(0,a.useRef)(null);function n(e){s(Math.max(30,Math.min(70,e)))}return(0,r.jsxs)("div",{className:"split "+c().split,ref:i,style:{gridTemplateColumns:t+"% var(--control) minmax(0, 1fr)"},children:[(0,r.jsx)("article",{children:e[0]}),(0,r.jsx)("div",{role:"separator",tabIndex:0,"aria-label":"Resize panes","aria-orientation":"vertical","aria-valuemin":30,"aria-valuemax":70,"aria-valuenow":t,onPointerDown:e=>e.currentTarget.setPointerCapture(e.pointerId),onPointerMove:e=>{if(e.currentTarget.hasPointerCapture(e.pointerId)){let t=i.current.getBoundingClientRect();n(Math.round((e.clientX-t.left-e.currentTarget.offsetWidth/2)*100/t.width))}},onKeyDown:e=>{["ArrowRight","ArrowLeft","Home","End"].includes(e.key)&&(e.preventDefault(),"Home"===e.key&&n(30),"End"===e.key&&n(70),"ArrowRight"===e.key&&n(t+5),"ArrowLeft"===e.key&&n(t-5))}}),(0,r.jsx)("section",{className:"work",children:e[1]})]})}function g({id:e}){let{p:t,update:s}=(0,b.DX)(),a=h.b.findIndex(t=>t.id===e),d=h.b[a],f=t.labsPassed.includes(e),v=u.Iy.find(e=>e.id===["wheel-speed","wheel-speed","bang","wheel-speed","sampling","odometry","subsystem","intake","lifecycle","bang","groups","chooser"][a]);return(0,r.jsxs)(r.Fragment,{children:[(0,r.jsx)(i.Qp,{items:[{label:"Coding lab",href:"/lab"}],current:"Challenge "+(a+1)}),(0,r.jsxs)("div",{className:c().heading,children:[(0,r.jsx)("h1",{children:d.title}),(0,r.jsxs)("small",{children:[d.skill," \xb7 ",d.difficulty," \xb7 ",d.minutes," min",t.assisted.includes(e)&&" \xb7 Assisted"]})]}),f&&(0,r.jsxs)("section",{className:c().passed,children:[(0,r.jsxs)("strong",{children:[(0,r.jsx)(o.kW,{state:"Complete"}),"Passed"]}),(0,r.jsx)("span",{children:d.diagnostic}),h.b[a+1]?(0,r.jsxs)(i.Yq,{variant:"secondary",href:"/lab/"+h.b[a+1].id,children:["Next \xb7 ",h.b[a+1].title]}):(0,r.jsx)(i.Yq,{variant:"secondary",href:"/lab",children:"View lab summary"})]}),(0,r.jsx)(n.default,{ex:d,onResult:t=>{t&&s(t=>({...t,labsPassed:(0,p.Am)(t.labsPassed,e)}))},renderLab:({method:e,hints:t,solution:s,editor:a})=>(0,r.jsxs)(x,{children:[(0,r.jsx)(l.tU,{label:"Challenge guide",tabs:[{label:"Description",panel:(0,r.jsxs)(r.Fragment,{children:[(0,r.jsx)("p",{className:"lead",children:d.goal}),(0,r.jsx)("h2",{children:"Method"}),e,(0,r.jsx)("h2",{children:"Examples"}),(0,r.jsxs)(i.XI,{"aria-label":"Example calls",children:[(0,r.jsx)("thead",{children:(0,r.jsxs)("tr",{children:[(0,r.jsx)("th",{scope:"col",children:"Method call"}),(0,r.jsx)("th",{scope:"col",children:"Return value"})]})}),(0,r.jsx)("tbody",{children:d.tests.filter(e=>!e.hidden).slice(0,3).map(e=>(0,r.jsxs)("tr",{children:[(0,r.jsx)("td",{children:(0,r.jsxs)("code",{children:[d.method,"(",e.input,")"]})}),(0,r.jsx)("td",{children:(0,r.jsx)("code",{children:e.expected})})]},e.input))})]}),(0,r.jsx)("small",{children:"Keep the method signature. Replace the starter return value, then run the tests in your browser."})]})},{label:"Hints",panel:t},{label:"Related lesson",panel:(0,r.jsxs)(r.Fragment,{children:[(0,r.jsx)("h2",{children:v.title}),(0,r.jsx)("p",{children:v.goal}),(0,r.jsx)(i.Yq,{href:(0,m.p0)(v),variant:"secondary",children:"Open lesson"}),(0,r.jsx)("h2",{children:"Resources"}),(0,r.jsxs)("div",{className:c().resources,children:[(0,r.jsx)("a",{href:d.source[0],children:"Java reference"}),(0,r.jsx)(i.Yq,{href:"/download",children:"Download desktop exercises"}),(0,r.jsx)(b.KP,{text:d.goal})]})]})},{label:"Solution",panel:s}]}),a]})},e)]})}},4328:e=>{e.exports={heading:"Lab_heading__0wG67",passed:"Lab_passed__v2vBx",split:"Lab_split__hqOoj",resources:"Lab_resources__aOFhu"}},9249:e=>{e.exports={workspace:"Java_workspace__1ZT_g",file:"Java_file__7meR_",toolbar:"Java_toolbar__5itby",failure:"Java_failure__IgEDN",lock:"Java_lock__0PVNV",editor:"Java_editor__5kEkQ",results:"Java_results__8USZ7",help:"Java_help__vLskD"}}},e=>{e.O(0,[4950,2105,8664,7847,1206,9165,9274,3594,7358],()=>e(e.s=1194)),_N_E=e.O()}]);