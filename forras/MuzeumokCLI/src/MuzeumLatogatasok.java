import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.stream.Collectors;

public class MuzeumLatogatasok {

    // Belső osztály, hogy egy fájlban maradjon minden
    static class Latogatas {
        String nev, muzeum, varos, tipus;
        double idotartam;

        public Latogatas(String sor) {
            // Idézőjelek leszedése és darabolás
            String[] s = sor.replace("\"", "").split(",");

            // A beküldött exhibitions.csv alapján az oszlopok:
            // 0: visit_name, 1: description, 2: visit_time, 3: museum_name, 4: city, 5: type_name
            this.nev = s[0].trim();
            this.idotartam = Double.parseDouble(s[2].trim());
            this.muzeum = s[3].trim();
            this.varos = s[4].trim();
            this.tipus = s[5].trim();
        }
    }

    public static int szavakSzama(String muzeumNev) {
        if (muzeumNev == null) return 0;
        return muzeumNev.split(" ").length;
    }

    public static void main(String[] args) {
        List<Latogatas> latogatasok = new ArrayList<>();
        try {
            List<String> sorok = Files.readAllLines(Paths.get("exhibitions.csv"), StandardCharsets.UTF_8);

            for (String sor : sorok) {
                // Átugorjuk a fejlécet és az üres sorokat
                if (sor.isBlank() || sor.startsWith("visit_name")) continue;

                try {
                    latogatasok.add(new Latogatas(sor));
                } catch (Exception e) {
                    // Ha egy sor hibás, kihagyjuk, nem omlik össze a program
                }
            }
        } catch (IOException e) {
            System.out.println("Hiba: Nem talalhato az exhibitions.csv fajl!");
            return;
        }

        // 3. feladat: Számlálás Olvassuk be a fájl adatait megfelelő adatszerkezetbe! 1p
        //Jelenítsük meg a beolvasott rekordok számát!
        System.out.println("Az exhibitions.csv fajlbol " + latogatasok.size() + " latogatas adata beolvasva");

        // 4. feladat: Leghosszabb Írjuk ki a leghosszabb látogatás adatait (látogató neve, múzeum neve, időtartam)!
        if (!latogatasok.isEmpty()) {
            Latogatas max = latogatasok.stream().max(Comparator.comparingDouble(l -> l.idotartam)).get();
            System.out.println("A leghosszabb latogatas: " + max.nev + " - " + max.muzeum + ": " + max.idotartam + " ora");
        }

        // 5. feladat: Guided tour csökkenőben Jelenítsük meg a guided tour típusú látogatásokat
        //(látogató neve + múzeum neve + időtartam), időtartam szerint csökkenő sorrendben!
        System.out.println("A guided tour tipusu latogatasok (idotartam szerint csokkenoben):");
        latogatasok.stream()
                .filter(l -> l.tipus.equalsIgnoreCase("guided tour"))
                .sorted(Comparator.comparingDouble((Latogatas l) -> l.idotartam).reversed())
                .forEach(l -> System.out.println(l.nev + " - " + l.muzeum + " (" + l.idotartam + " ora)"));

        // 6-7. Számoljuk össze, hány különböző múzeum szerepel a fájlban! 1p
        //Válasszunk közülük egyet véletlenszerűen! 1p
        //Írjuk ki, hogy kik látogatták meg azt a múzeumot!
        Set<String> muzeumok = latogatasok.stream().map(l -> l.muzeum).collect(Collectors.toSet());
        System.out.println("Osszesen " + muzeumok.size() + " kulonbozo muzeum talalhato a fajlban");

        if (!muzeumok.isEmpty()) {
            List<String> muzLista = new ArrayList<>(muzeumok);
            String vMuz = muzLista.get(new Random().nextInt(muzLista.size()));
            System.out.println("Kozuluk egy veletlen kivalasztott: " + vMuz + ", latogatoi:");
            latogatasok.stream().filter(l -> l.muzeum.equals(vMuz)).forEach(l -> System.out.println(l.nev));
        }

        // 8. feladat:
        //Keressük meg a legtöbb szóból álló múzeumnevet!
        muzeumok.stream()
                .max(Comparator.comparingInt(MuzeumLatogatasok::szavakSzama))
                .ifPresent(n -> System.out.println("Legtobb szobol allo muzeumev: " + n));

        // 9-10. feladat: Városonként írjuk ki, hogy melyik városban hány látogatás található! 1p
        //A kiíratás növekvő városnév szerint történjen! 1p
        //Az elemeket vessző válassza el, de az utolsó után ne legyen vessző!
        Map<String, Long> stat = latogatasok.stream()
                .collect(Collectors.groupingBy(l -> l.varos, TreeMap::new, Collectors.counting()));
        String statStr = stat.entrySet().stream()
                .map(e -> e.getKey() + " (" + e.getValue() + ")")
                .collect(Collectors.joining(", "));
        System.out.println("Latogatasok szama varosonkent: " + statStr);

        // 11. feladat: Mentsük a rovid_latogatasok.txt fájlba a mintának megfelelően
        //a 2 óránál rövidebb látogatások adatait!
        try (PrintWriter pw = new PrintWriter(new OutputStreamWriter(new FileOutputStream("rovid_latogatasok.txt"), StandardCharsets.UTF_8))) {
            for (Latogatas l : latogatasok) {
                if (l.idotartam < 2) {
                    pw.print(l.nev + " - " + l.muzeum + ": " + l.idotartam + " ora");
                }
            }
            System.out.println("A 2 oranal rovidebb latogatasok adatai kiirva a rovid_latogatasok.txt fajlba");
        } catch (IOException e) {}
    }
}