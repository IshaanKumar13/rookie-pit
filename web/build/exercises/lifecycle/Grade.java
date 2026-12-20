public class Grade { public static void main(String[] args) {
try { System.out.println("case0=" + Solution.solve(true)); } catch (Throwable t) { System.out.println("case0=error"); }
try { System.out.println("case1=" + Solution.solve(false)); } catch (Throwable t) { System.out.println("case1=error"); }
} }