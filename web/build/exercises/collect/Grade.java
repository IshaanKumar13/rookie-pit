public class Grade { public static void main(String[] args) {
try { System.out.println("case0=" + Solution.solve(true, false)); } catch (Throwable t) { System.out.println("case0=error"); }
try { System.out.println("case1=" + Solution.solve(true, true)); } catch (Throwable t) { System.out.println("case1=error"); }
try { System.out.println("case2=" + Solution.solve(false, false)); } catch (Throwable t) { System.out.println("case2=error"); }
try { System.out.println("case3=" + Solution.solve(false, true)); } catch (Throwable t) { System.out.println("case3=error"); }
} }