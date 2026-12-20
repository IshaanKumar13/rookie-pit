public class Grade { public static void main(String[] args) {
try { System.out.println("case0=" + Solution.solve(0.4)); } catch (Throwable t) { System.out.println("case0=error"); }
try { System.out.println("case1=" + Solution.solve(-0.4)); } catch (Throwable t) { System.out.println("case1=error"); }
try { System.out.println("case2=" + Solution.solve(0)); } catch (Throwable t) { System.out.println("case2=error"); }
try { System.out.println("case3=" + Solution.solve(0.8)); } catch (Throwable t) { System.out.println("case3=error"); }
try { System.out.println("case4=" + Solution.solve(-0.8)); } catch (Throwable t) { System.out.println("case4=error"); }
try { System.out.println("case5=" + Solution.solve(1)); } catch (Throwable t) { System.out.println("case5=error"); }
try { System.out.println("case6=" + Solution.solve(-1)); } catch (Throwable t) { System.out.println("case6=error"); }
try { System.out.println("case7=" + Solution.solve(1.3)); } catch (Throwable t) { System.out.println("case7=error"); }
try { System.out.println("case8=" + Solution.solve(-1.3)); } catch (Throwable t) { System.out.println("case8=error"); }
try { System.out.println("case9=" + Solution.solve(0.16)); } catch (Throwable t) { System.out.println("case9=error"); }
} }