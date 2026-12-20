public class Grade { public static void main(String[] args) {
try { System.out.println("case0=" + Solution.loadedVoltage(100,20)); } catch (Throwable t) { System.out.println("case0=error"); }
try { System.out.println("case1=" + Solution.loadedVoltage(0,20)); } catch (Throwable t) { System.out.println("case1=error"); }
try { System.out.println("case2=" + Solution.loadedVoltage(200,25)); } catch (Throwable t) { System.out.println("case2=error"); }
} }