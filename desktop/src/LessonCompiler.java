import java.io.ByteArrayOutputStream;
import java.net.URI;
import java.lang.invoke.MethodHandles;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.function.DoublePredicate;
import java.util.regex.Pattern;
import javax.tools.*;

final class LessonCompiler {
    static final String STARTER = "return distanceMeters >= 0.80;";
    static final int MAX_LENGTH = 1400;
    private static final JavaCompiler COMPILER = ToolProvider.getSystemJavaCompiler();
    private static final Pattern TOKEN = Pattern.compile(
        "\\s+|//[^\\n]*|/\\*[\\s\\S]*?\\*/|(?:\\d+(?:\\.\\d*)?|\\.\\d+)(?:[eE][+-]?\\d+)?"
        + "|[a-zA-Z_$][\\w$]*|[<>=!&|+*/%(){}?:;-]");
    private static final Set<String> WORDS = Set.of("return", "if", "else", "true", "false", "distanceMeters");

    static final class EditException extends Exception {
        final boolean diagnostic;
        EditException(boolean diagnostic, String message) {
            super(message);
            this.diagnostic = diagnostic;
        }
    }

    // The exercise accepts a bounded method body. Javac checks Java syntax and types.
    private static void validate(String body) throws EditException {
        if (body.length() > MAX_LENGTH)
            throw new EditException(false, "Keep your code to 1,400 characters or fewer.");
        if (body.indexOf('\\') >= 0)
            throw new EditException(false, "Use ordinary Java characters in this lesson.");
        var matcher = TOKEN.matcher(body);
        int end = 0, braces = 0;
        while (matcher.find()) {
            String token = matcher.group();
            char first = token.charAt(0);
            if (matcher.start() != end || ((Character.isLetter(first) || first == '$' || first == '_') && !WORDS.contains(token)))
                throw new EditException(false, "Use distanceMeters, numbers, comparisons, arithmetic, return, or if/else in the editor.");
            if (token.equals("{")) braces++;
            if (token.equals("}") && --braces < 0)
                throw new EditException(false, "Remove the extra closing brace.");
            end = matcher.end();
        }
        if (end != body.length() || braces != 0)
            throw new EditException(false, "Check the characters and matching braces in your code.");
    }

    static boolean available() { return COMPILER != null; }

    static DoublePredicate compile(String input) throws EditException {
        String body = input.replace("\r\n", "\n").replace('\r', '\n');
        validate(body);
        // The editor shows just the method body. These two opening lines give javac a class and a method to compile.
        String source = "final class LearnerStop implements java.util.function.DoublePredicate {\n"
            + "boolean isFinished(double distanceMeters) {\n" + body + "\n}\n"
            + "public boolean test(double distanceMeters) { return isFinished(distanceMeters); }\n}\n";
        var unit = new SimpleJavaFileObject(URI.create("string:///LearnerStop.java"), JavaFileObject.Kind.SOURCE) {
            @Override public CharSequence getCharContent(boolean ignoreErrors) { return source; }
        };
        var diagnostics = new DiagnosticCollector<JavaFileObject>();
        var bytes = new ByteArrayOutputStream();
        try (var standard = COMPILER.getStandardFileManager(diagnostics, Locale.ENGLISH, null);
             var memory = new ForwardingJavaFileManager<>(standard) {
                @Override public JavaFileObject getJavaFileForOutput(Location location, String name,
                        JavaFileObject.Kind kind, FileObject sibling) {
                    return new SimpleJavaFileObject(URI.create("mem:///" + name + kind.extension), kind) {
                        @Override public ByteArrayOutputStream openOutputStream() { return bytes; }
                    };
                }
             }) {
            if (!COMPILER.getTask(null, memory, diagnostics, List.of("-proc:none", "-classpath", ""), null, List.of(unit)).call()) {
                var error = diagnostics.getDiagnostics().stream()
                    .filter(d -> d.getKind() == Diagnostic.Kind.ERROR).findFirst().orElseThrow();
                // Subtract those two lines so the error points to the line the learner sees in the editor.
                long line = Math.max(1, Math.min(body.lines().count(), error.getLineNumber() - 2));
                throw new EditException(true, "Editor line " + line + ": " + error.getMessage(Locale.ENGLISH));
            }
            // A hidden class can be collected after its run. No temporary source or class files are needed.
            Class<?> code = MethodHandles.lookup().defineHiddenClass(bytes.toByteArray(), true).lookupClass();
            return (DoublePredicate) code.getDeclaredConstructor().newInstance();
        } catch (java.io.IOException | ReflectiveOperationException problem) {
            throw new IllegalStateException("Could not load the compiled method.", problem);
        }
    }
}
