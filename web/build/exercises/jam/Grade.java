public class Grade { public static void main(String[] args) {
try { System.out.println("case0=" + Solution.solve(false, true, true)); } catch (Throwable t) { System.out.println("case0=error"); }
try { System.out.println("case1=" + Solution.solve(true, true, true)); } catch (Throwable t) { System.out.println("case1=error"); }
try { System.out.println("case2=" + Solution.solve(true, false, false)); } catch (Throwable t) { System.out.println("case2=error"); }
try { System.out.println("case3=" + Solution.solve(true, false, true)); } catch (Throwable t) { System.out.println("case3=error"); }
try { System.out.println("case4=" + Solution.solve(false, false, false)); } catch (Throwable t) { System.out.println("case4=error"); }
try { System.out.println("case5=" + Solution.solve(false, true, false)); } catch (Throwable t) { System.out.println("case5=error"); }
try { System.out.println("case6=" + Solution.solve(false, false, true)); } catch (Throwable t) { System.out.println("case6=error"); }
try { System.out.println("case7=" + Solution.solve(true, true, false)); } catch (Throwable t) { System.out.println("case7=error"); }
} }