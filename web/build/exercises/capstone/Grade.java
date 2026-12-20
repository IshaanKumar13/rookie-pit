public class Grade { public static void main(String[] args) {
Solution.Intake probe = new Solution.Intake(); edu.wpi.first.wpilibj2.command.Command action = probe.collect(false); if(!action.getRequirements().contains(probe)) throw new AssertionError(); edu.wpi.first.wpilibj2.command.CommandScheduler.getInstance().schedule(action); edu.wpi.first.wpilibj2.command.CommandScheduler.getInstance().run(); if(Math.abs(probe.read()-.6)>1e-6) throw new AssertionError(); action.cancel(); if(probe.read()!=0) throw new AssertionError();
try { System.out.println("case0=" + Solution.solve(false,false)); } catch (Throwable t) { System.out.println("case0=error"); }
try { System.out.println("case1=" + Solution.solve(true,false)); } catch (Throwable t) { System.out.println("case1=error"); }
try { System.out.println("case2=" + Solution.solve(false,true)); } catch (Throwable t) { System.out.println("case2=error"); }
try { System.out.println("case3=" + Solution.solve(true,true)); } catch (Throwable t) { System.out.println("case3=error"); }
} }