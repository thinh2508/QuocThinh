package util;

import java.util.concurrent.ThreadLocalRandom;

public final class Ids {
  private Ids() {}
  public static String custId() { return "C" + rand6(); }
  public static String accId()  { return "A" + rand6(); }
  private static String rand6() {
    int n = ThreadLocalRandom.current().nextInt(0, 1_000_000);
    return String.format("%06d", n);
  }
}
