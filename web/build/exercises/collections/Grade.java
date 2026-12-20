public class Grade { public static void main(String[] args) {
try { System.out.println("case0=" + Solution.solve(2,-1,6)); } catch (Throwable t) { System.out.println("case0=error"); }
try { System.out.println("case1=" + Solution.solve(-1,-1,-1)); } catch (Throwable t) { System.out.println("case1=error"); }
try { System.out.println("case2=" + Solution.solve(0,2,4)); } catch (Throwable t) { System.out.println("case2=error"); }
} }