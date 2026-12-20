public class Grade { public static void main(String[] args) {
try { System.out.println("case0=" + Solution.solve(0.6,true,false)); } catch (Throwable t) { System.out.println("case0=error"); }
try { System.out.println("case1=" + Solution.solve(-0.3,true,false)); } catch (Throwable t) { System.out.println("case1=error"); }
try { System.out.println("case2=" + Solution.solve(-0.5,false,true)); } catch (Throwable t) { System.out.println("case2=error"); }
try { System.out.println("case3=" + Solution.solve(0.4,false,false)); } catch (Throwable t) { System.out.println("case3=error"); }
} }