public class Grade { public static void main(String[] args) {
try { System.out.println("case0=" + Solution.solve(150,2)); } catch (Throwable t) { System.out.println("case0=error"); }
try { System.out.println("case1=" + Solution.solve(350,1)); } catch (Throwable t) { System.out.println("case1=error"); }
try { System.out.println("case2=" + Solution.solve(-120,2)); } catch (Throwable t) { System.out.println("case2=error"); }
try { System.out.println("case3=" + Solution.solve(90,1)); } catch (Throwable t) { System.out.println("case3=error"); }
} }