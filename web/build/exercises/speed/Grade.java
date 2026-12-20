public class Grade { public static void main(String[] args) {
try { System.out.println("case0=" + Solution.solve(true,2900,3000)); } catch (Throwable t) { System.out.println("case0=error"); }
try { System.out.println("case1=" + Solution.solve(false,3000,3000)); } catch (Throwable t) { System.out.println("case1=error"); }
try { System.out.println("case2=" + Solution.solve(true,3101,3000)); } catch (Throwable t) { System.out.println("case2=error"); }
try { System.out.println("case3=" + Solution.solve(true,3100,3000)); } catch (Throwable t) { System.out.println("case3=error"); }
} }