public class Grade { public static void main(String[] args) {
try { System.out.println("case0=" + (Solution.validBranch(40,1) ? 1 : 0)); } catch (Throwable t) { System.out.println("case0=error"); }
try { System.out.println("case1=" + (Solution.validBranch(50,1) ? 1 : 0)); } catch (Throwable t) { System.out.println("case1=error"); }
try { System.out.println("case2=" + (Solution.validBranch(20,2) ? 1 : 0)); } catch (Throwable t) { System.out.println("case2=error"); }
try { System.out.println("case3=" + (Solution.validBranch(0,1) ? 1 : 0)); } catch (Throwable t) { System.out.println("case3=error"); }
} }