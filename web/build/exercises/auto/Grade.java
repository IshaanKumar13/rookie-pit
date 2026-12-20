public class Grade { public static void main(String[] args) {
try { System.out.println("case0=" + Solution.solve(0,0,false,false,false)); } catch (Throwable t) { System.out.println("case0=error"); }
try { System.out.println("case1=" + Solution.solve(4,2,false,true,false)); } catch (Throwable t) { System.out.println("case1=error"); }
try { System.out.println("case2=" + Solution.solve(6,2,true,true,false)); } catch (Throwable t) { System.out.println("case2=error"); }
try { System.out.println("case3=" + Solution.solve(15,0,false,false,false)); } catch (Throwable t) { System.out.println("case3=error"); }
try { System.out.println("case4=" + Solution.solve(8,3,true,true,true)); } catch (Throwable t) { System.out.println("case4=error"); }
} }