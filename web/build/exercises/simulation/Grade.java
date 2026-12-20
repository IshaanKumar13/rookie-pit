public class Grade { public static void main(String[] args) {
try { System.out.println("case0=" + Solution.solve(1.05, 1)); } catch (Throwable t) { System.out.println("case0=error"); }
try { System.out.println("case1=" + Solution.solve(0.8, 1)); } catch (Throwable t) { System.out.println("case1=error"); }
try { System.out.println("case2=" + Solution.solve(1.06, 1)); } catch (Throwable t) { System.out.println("case2=error"); }
try { System.out.println("case3=" + Solution.solve(0.95, 1)); } catch (Throwable t) { System.out.println("case3=error"); }
try { System.out.println("case4=" + Solution.solve(1, 1)); } catch (Throwable t) { System.out.println("case4=error"); }
} }