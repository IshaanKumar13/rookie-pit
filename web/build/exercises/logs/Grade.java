public class Grade { public static void main(String[] args) {
try { System.out.println("case0=" + Solution.solve(true,true,40)); } catch (Throwable t) { System.out.println("case0=error"); }
try { System.out.println("case1=" + Solution.solve(false,true,20)); } catch (Throwable t) { System.out.println("case1=error"); }
try { System.out.println("case2=" + Solution.solve(false,false,25)); } catch (Throwable t) { System.out.println("case2=error"); }
try { System.out.println("case3=" + Solution.solve(false,false,20)); } catch (Throwable t) { System.out.println("case3=error"); }
} }