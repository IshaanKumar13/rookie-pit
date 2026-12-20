public class Grade { public static void main(String[] args) {
try { System.out.println("case0=" + Solution.solve(false,300)); } catch (Throwable t) { System.out.println("case0=error"); }
try { System.out.println("case1=" + Solution.solve(true,300)); } catch (Throwable t) { System.out.println("case1=error"); }
try { System.out.println("case2=" + Solution.solve(false,80)); } catch (Throwable t) { System.out.println("case2=error"); }
} }