public class Grade { public static void main(String[] args) {
try { System.out.println("case0=" + Solution.solve(7,2)); } catch (Throwable t) { System.out.println("case0=error"); }
try { System.out.println("case1=" + Solution.solve(5,0)); } catch (Throwable t) { System.out.println("case1=error"); }
try { System.out.println("case2=" + Solution.solve(3,-1)); } catch (Throwable t) { System.out.println("case2=error"); }
} }