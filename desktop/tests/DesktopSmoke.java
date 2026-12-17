/** Check the packaged classes and their manifest classpath without opening a Swing window. */
public final class DesktopSmoke {
    public static void main(String[] args) throws Exception {
        if (RookiePit.class.getResource("/chassis.mesh") == null) throw new AssertionError("Missing mesh");

        var straight = Practice.run(new Practice.Setup(.4, .4, null));
        var pivot = Practice.run(new Practice.Setup(.4, -.4, null));
        if (!Practice.result(true, straight).passed()) throw new AssertionError("Straight drive");
        if (!Practice.turnResult(pivot).passed()) throw new AssertionError("Clockwise turn");

        var cutoff = LessonCompiler.compile("return distanceMeters >= 1.90;");
        var stop = Practice.run(new Practice.Setup(.4, .4, cutoff));
        System.out.println(Practice.result(false, stop));
        if (!Practice.result(false, stop).passed()) throw new AssertionError("Stop command");
    }
}
