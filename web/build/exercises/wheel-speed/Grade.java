public class Grade { public static void main(String[] args) {
try { System.out.println("case0=" + Solution.forwardSpeed(2,4)); } catch (Throwable t) { System.out.println("case0=error"); }
try { System.out.println("case1=" + Solution.forwardSpeed(1,-1)); } catch (Throwable t) { System.out.println("case1=error"); }
try { System.out.println("case2=" + Solution.forwardSpeed(-2,-4)); } catch (Throwable t) { System.out.println("case2=error"); }
} }