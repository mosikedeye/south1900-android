package cn.redhome.fanhub;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.function.Predicate;
import java.util.function.ToIntFunction;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/* JADX INFO: loaded from: classes.dex */
public final class DfbRosterParser {
    static final Map<String, String> CLUBS;
    public static final String SOURCE = "https://datencenter.dfb.de/en/competitions/12/seasons/2026-2027/teams/209?datacenter_name=data-center";
    static final Pattern ROW = Pattern.compile("<tr\\s+class=\"c-Table-body-row\"\\s*>(.*?)</tr>", 32);
    static final Pattern CELL = Pattern.compile("<td(?:\\s[^>]*)?>(.*?)</td>", 32);
    static final Pattern PERSON = Pattern.compile("<a\\s+href=\"https://datencenter\\.dfb\\.de/en/profile/(\\d{1,9})(?:\\?[^\"]*)?\"[^>]*>([^<>]+)</a>", 32);
    static final Pattern TERM = Pattern.compile("<small>\\s*\\((from|until) (\\d{4}-\\d{2}-\\d{2})\\)\\s*</small>");
    static final Pattern GROUP = Pattern.compile("<table>\\s*<thead>\\s*<tr>\\s*<th[^>]*>\\s*(Torwart|Abwehr|Feldspieler|Mittelfeld|Sturm)\\s*</th>.*?<tbody>(.*?)</tbody>\\s*</table>", 32);
    static final Pattern ROUND = Pattern.compile("https://datencenter\\.dfb\\.de/en/data-center/bundesliga/2026-2027/(\\d{1,2})-matchday/(\\d{1,9})\"(?:[^>]*)>");
    static final Pattern MATCH_ROW = Pattern.compile("<div\\s+class=\"c-MatchTable-row\"\\s*>");
    static final Pattern TEAM = Pattern.compile("/teams/([a-z0-9-]{2,50})\\?datacenter_name");
    static final Pattern EXACT = Pattern.compile("(\\d{4}-\\d{2}-\\d{2}) (\\d{2}:\\d{2})");
    static final Pattern DESCRIPTION = Pattern.compile("c-MatchTable-description\"[^>]*>\\s*<p[^>]*>(.*?)</p>", 32);
    static final Map<String, String> POSITION = new HashMap();

    static {
        POSITION.put("Torwart", "GK");
        POSITION.put("Abwehr", "DF");
        POSITION.put("Feldspieler", "FIELD");
        POSITION.put("Mittelfeld", "MF");
        POSITION.put("Sturm", "FW");
        HashMap map = new HashMap();
        for (String str : "1-fc-cologne=KOE 1-fc-union-berlin=FCU 1-fsv-mainz-05=M05 bayer-leverkusen=B04 bayern-munich=FCB borussia-dortmund=BVB borussia-monchengladbach=BMG eintracht-frankfurt=SGE fc-augsburg=FCA fc-schalke-04=S04 hamburger-sv-943=HSV rb-leipzig=RBL sc-freiburg=SCF sc-paderborn-07=SCP sv-elversberg=ELV tsg-hoffenheim=TSG vfb-stuttgart=VFB werder-bremen=SVW".split(" ")) {
            String[] strArrSplit = str.split("=");
            map.put(strArrSplit[0], strArrSplit[1]);
        }
        CLUBS = Collections.unmodifiableMap(map);
    }

    public static final class Player {
        public final String from;
        public final String id;
        public final String name;
        public final int number;
        public final String position;
        public final String until;

        Player(String str, String str2, String str3, int i, String str4, String str5) {
            this.id = str;
            this.name = str2;
            this.position = str3;
            this.number = i;
            this.from = str4;
            this.until = str5;
        }
    }

    public static final class Fixture {
        public final String away;
        public final String date;
        public final String home;
        public final String id;
        public final int round;
        public final String time;

        Fixture(int i, String str, String str2, String str3, String str4, String str5) {
            this.round = i;
            this.id = str;
            this.home = str2;
            this.away = str3;
            this.date = str4;
            this.time = str5;
        }
    }

    public static final class Data {
        public final List<Fixture> fixtures;
        public final List<Player> roster;

        Data(List<Player> list, List<Fixture> list2) {
            this.roster = Collections.unmodifiableList(list);
            this.fixtures = Collections.unmodifiableList(list2);
        }
    }

    private static String text(String str) {
        Matcher matcher = Pattern.compile("&#(x[0-9a-fA-F]{1,6}|[0-9]{1,7});").matcher(str.replace("&amp;", "&").replace("&nbsp;", " ").replace("&apos;", "'").replace("&#39;", "'").replace("&quot;", "\"").replace("&ouml;", "ö").replace("&uuml;", "ü").replace("&auml;", "ä").replace("&szlig;", "ß"));
        StringBuffer stringBuffer = new StringBuffer();
        while (matcher.find()) {
            String strGroup = matcher.group(1);
            int i = strGroup.startsWith("x") ? Integer.parseInt(strGroup.substring(1), 16) : Integer.parseInt(strGroup);
            if (!Character.isValidCodePoint(i) || Character.isISOControl(i)) {
                throw new IllegalArgumentException("entity");
            }
            matcher.appendReplacement(stringBuffer, Matcher.quoteReplacement(new String(Character.toChars(i))));
        }
        matcher.appendTail(stringBuffer);
        return stringBuffer.toString().trim().replaceAll("\\s+", " ");
    }

    private static void require(boolean z, String str) {
        if (!z) {
            throw new IllegalArgumentException(str);
        }
    }

    /* JADX WARN: Code duplicated, block: B:146:0x03ba  */
    /* JADX WARN: Code duplicated, block: B:147:0x03bc  */
    /* JADX WARN: Code duplicated, block: B:149:0x03e4 A[LOOP:4: B:142:0x03a4->B:149:0x03e4, LOOP_END] */
    /* JADX WARN: Multi-variable type inference failed */
    public static Data parse(String str) {
        int i;
        String str2;
        String str3;
        String str4;
        int i2;
        boolean z;
        String str5 = str;
        int i3 = 1;
        require(str5 != null && str.length() > 30000 && str.length() < 2000000, "page size");
        int iIndexOf = str5.indexOf("Squad Bundesliga 2026/2027");
        int iIndexOf2 = str5.indexOf("Match plan Bundesliga 2026/2027");
        require(iIndexOf > 0 && iIndexOf2 > iIndexOf && str5.contains("Bayern München"), "team/season sections");
        ArrayList arrayList = new ArrayList();
        HashSet hashSet = new HashSet();
        HashSet hashSet2 = new HashSet();
        Matcher matcher = GROUP.matcher(str5.substring(iIndexOf, iIndexOf2));
        while (true) {
            i = 2;
            if (!matcher.find()) {
                break;
            }
            String str6 = POSITION.get(matcher.group(1));
            require(hashSet2.add(str6), "duplicate position");
            Matcher matcher2 = ROW.matcher(matcher.group(2));
            int i4 = 0;
            while (matcher2.find()) {
                Matcher matcher3 = CELL.matcher(matcher2.group(1));
                ArrayList arrayList2 = new ArrayList();
                while (matcher3.find()) {
                    arrayList2.add(matcher3.group(1).trim());
                }
                require(arrayList2.size() == 3, "roster cells");
                Matcher matcher4 = PERSON.matcher((CharSequence) arrayList2.get(1));
                require(matcher4.find(), "roster profile");
                String strGroup = matcher4.group(1);
                String strText = text(matcher4.group(2));
                require(hashSet.add(strGroup) && strText.length() >= 2 && strText.length() <= 80 && strText.matches("[\\p{L}\\p{M} .’'\\-]+"), "roster identity");
                String strText2 = text((String) arrayList2.get(0));
                require(strText2.isEmpty() || strText2.matches("\\d{1,3}"), "shirt number");
                int i5 = strText2.isEmpty() ? -1 : Integer.parseInt(strText2);
                require(i5 >= -1 && i5 <= 999, "shirt range");
                Matcher matcher5 = TERM.matcher((CharSequence) arrayList2.get(1));
                String str7 = "";
                String str8 = str7;
                while (matcher5.find()) {
                    matcher2 = matcher2;
                    i5 = i5;
                    String str9 = str8;
                    String str10 = str7;
                    String string = LocalDate.parse(matcher5.group(2)).toString();
                    if (matcher5.group(1).equals("from")) {
                        str7 = string;
                        str8 = str9;
                    } else {
                        str7 = str10;
                        str8 = string;
                    }
                }
                if (str7.isEmpty() || str8.isEmpty()) {
                    str4 = str8;
                } else {
                    str4 = str8;
                    boolean z2 = str7.compareTo(str4) <= 0;
                    Matcher matcher6 = matcher2;
                    require(z2, "registration dates");
                    i2 = 0;
                    while (Pattern.compile("<small(?:\\s[^>]*)?>").matcher((CharSequence) arrayList2.get(1)).find()) {
                        i2++;
                    }
                    if (i2 == (!str7.isEmpty() ? 1 : 0) + (!str4.isEmpty() ? 1 : 0)) {
                        z = true;
                    } else {
                        z = false;
                    }
                    require(z, "unknown roster terms");
                    arrayList.add(new Player(strGroup, strText, str6, i5, str7, str4));
                    i4++;
                    str5 = str;
                    matcher2 = matcher6;
                }
                Matcher matcher7 = matcher2;
                require(z2, "registration dates");
                i2 = 0;
                while (Pattern.compile("<small(?:\\s[^>]*)?>").matcher((CharSequence) arrayList2.get(1)).find()) {
                    i2++;
                }
                if (i2 == (!str7.isEmpty() ? 1 : 0) + (!str4.isEmpty() ? 1 : 0)) {
                    z = true;
                } else {
                    z = false;
                }
                require(z, "unknown roster terms");
                arrayList.add(new Player(strGroup, strText, str6, i5, str7, str4));
                i4++;
                str5 = str;
                matcher2 = matcher7;
            }
            require(i4 > 0, "empty position");
            i3 = 1;
        }
        require((!hashSet2.containsAll(Arrays.asList("GK", "DF", "MF", "FW")) || arrayList.size() < 18 || arrayList.size() > 65) ? 0 : i3, "incomplete roster");
        require(arrayList.stream().filter(new Predicate() { // from class: cn.redhome.fanhub.DfbRosterParser$$ExternalSyntheticLambda0
            @Override // java.util.function.Predicate
            public final boolean test(Object obj) {
                return ((DfbRosterParser.Player) obj).position.equals("GK");
            }
        }).count() >= 2 ? i3 : 0, "goalkeeper coverage");
        ArrayList arrayList3 = new ArrayList();
        HashSet hashSet3 = new HashSet();
        HashSet hashSet4 = new HashSet();
        String strSubstring = str5.substring(iIndexOf2);
        Matcher matcher8 = MATCH_ROW.matcher(strSubstring);
        ArrayList arrayList4 = new ArrayList();
        while (matcher8.find()) {
            arrayList4.add(Integer.valueOf(matcher8.end()));
            i3 = 1;
            i = 2;
        }
        int i6 = 0;
        while (i6 < arrayList4.size()) {
            int i7 = i6 + 1;
            String strSubstring2 = strSubstring.substring(((Integer) arrayList4.get(i6)).intValue(), i7 < arrayList4.size() ? ((Integer) arrayList4.get(i7)).intValue() : Math.min(strSubstring.length(), ((Integer) arrayList4.get(i6)).intValue() + 7000));
            Matcher matcher9 = ROUND.matcher(strSubstring2);
            if (matcher9.find()) {
                int i8 = Integer.parseInt(matcher9.group(i3));
                String strGroup2 = matcher9.group(i);
                require((i8 < i3 || i8 > 34 || !hashSet3.add(Integer.valueOf(i8)) || !hashSet4.add(strGroup2)) ? 0 : i3, "fixture identity");
                require(strSubstring2.contains("id=\"match_" + strGroup2 + "\""), "fixture id mismatch");
                Matcher matcher10 = TEAM.matcher(strSubstring2);
                require(matcher10.find(), "home team");
                String str11 = CLUBS.get(matcher10.group(i3));
                require(matcher10.find(), "away team");
                String str12 = CLUBS.get(matcher10.group(i3));
                require((str11 == null || str12 == null || str11.equals(str12) || !("FCB".equals(str11) || "FCB".equals(str12))) ? 0 : i3, "fixture team");
                Matcher matcher11 = DESCRIPTION.matcher(strSubstring2);
                require(matcher11.find(), "fixture time section");
                Matcher matcher12 = EXACT.matcher(text(matcher11.group(i3)));
                if (!matcher12.find()) {
                    str2 = "";
                    str3 = str2;
                } else {
                    String string2 = LocalDate.parse(matcher12.group(i3)).toString();
                    String string3 = LocalTime.parse(matcher12.group(2)).toString();
                    require((string2.compareTo("2026-07-01") < 0 || string2.compareTo("2027-06-30") > 0) ? 0 : i3, "fixture season date");
                    str3 = string3;
                    str2 = string2;
                }
                arrayList3.add(new Fixture(i8, strGroup2, str11, str12, str2, str3));
            }
            i6 = i7;
            i3 = 1;
            i = 2;
        }
        require((arrayList3.size() == 34 && hashSet3.size() == 34) ? i3 : 0, "incomplete fixtures");
        require(arrayList3.stream().filter(new Predicate() { // from class: cn.redhome.fanhub.DfbRosterParser$$ExternalSyntheticLambda1
            @Override // java.util.function.Predicate
            public final boolean test(Object obj) {
                return DfbRosterParser.lambda$1((DfbRosterParser.Fixture) obj);
            }
        }).count() >= 12 ? i3 : 0, "fixture time coverage");
        arrayList3.sort(Comparator.comparingInt(new ToIntFunction() { // from class: cn.redhome.fanhub.DfbRosterParser$$ExternalSyntheticLambda2
            @Override // java.util.function.ToIntFunction
            public final int applyAsInt(Object obj) {
                return ((DfbRosterParser.Fixture) obj).round;
            }
        }));
        return new Data(arrayList, arrayList3);
    }

    static /* synthetic */ boolean lambda$1(Fixture fixture) {
        return !fixture.time.isEmpty();
    }
}
