package edu.wpi.first.wpilibj.smartdashboard;
import java.util.*;
  public class SendableChooser<T> {
    private final Map<String,T> options = new HashMap<>();
    private String fallback;

    public void setDefaultOption(String key, T value) {
      fallback = key;
      addOption(key, value);
    }
    public void addOption(String key, T value) { options.put(key, value); }
    // There is no connected dashboard in the browser lab.
    public T getSelected() { return options.get(fallback); }
  }