public class Grade { public static void main(String[] args) {
try { System.out.println("case0=" + Solution.solve("Leave", true)); } catch (Throwable t) { System.out.println("case0=error"); }
try { System.out.println("case1=" + Solution.solve("Leave", false)); } catch (Throwable t) { System.out.println("case1=error"); }
try { System.out.println("case2=" + Solution.solve(null, true)); } catch (Throwable t) { System.out.println("case2=error"); }
try { System.out.println("case3=" + Solution.solve("Idle", true)); } catch (Throwable t) { System.out.println("case3=error"); }
try { System.out.println("case4=" + Solution.solve("Unknown", true)); } catch (Throwable t) { System.out.println("case4=error"); }
} }