public class Grade { public static void main(String[] args) {
try { System.out.println("case0=" + Solution.wheelTurns(27, 6.75)); } catch (Throwable t) { System.out.println("case0=error"); }
try { System.out.println("case1=" + Solution.wheelTurns(0, 3)); } catch (Throwable t) { System.out.println("case1=error"); }
try { System.out.println("case2=" + Solution.wheelTurns(8, 0)); } catch (Throwable t) { System.out.println("case2=error"); }
try { System.out.println("case3=" + Solution.wheelTurns(10, -1)); } catch (Throwable t) { System.out.println("case3=error"); }
try { System.out.println("case4=" + Solution.wheelTurns(-10, 5)); } catch (Throwable t) { System.out.println("case4=error"); }
} }