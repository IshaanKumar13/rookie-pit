public class Grade { public static void main(String[] args) {
try { System.out.println("case0=" + Solution.solve(1,2,0.3)); } catch (Throwable t) { System.out.println("case0=error"); }
try { System.out.println("case1=" + Solution.solve(1.75,2,0.25)); } catch (Throwable t) { System.out.println("case1=error"); }
try { System.out.println("case2=" + Solution.solve(3,2,0)); } catch (Throwable t) { System.out.println("case2=error"); }
} }