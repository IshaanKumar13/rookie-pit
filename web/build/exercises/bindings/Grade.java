public class Grade { public static void main(String[] args) {
try { System.out.println("case0=" + Solution.solve(0.05)); } catch (Throwable t) { System.out.println("case0=error"); }
try { System.out.println("case1=" + Solution.solve(-0.55)); } catch (Throwable t) { System.out.println("case1=error"); }
try { System.out.println("case2=" + Solution.solve(1)); } catch (Throwable t) { System.out.println("case2=error"); }
try { System.out.println("case3=" + Solution.solve(0.1)); } catch (Throwable t) { System.out.println("case3=error"); }
try { System.out.println("case4=" + Solution.solve(-0.1)); } catch (Throwable t) { System.out.println("case4=error"); }
try { System.out.println("case5=" + Solution.solve(1.2)); } catch (Throwable t) { System.out.println("case5=error"); }
try { System.out.println("case6=" + Solution.solve(-2)); } catch (Throwable t) { System.out.println("case6=error"); }
try { System.out.println("case7=" + Solution.solve(0.55)); } catch (Throwable t) { System.out.println("case7=error"); }
} }