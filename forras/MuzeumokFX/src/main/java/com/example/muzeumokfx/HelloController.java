package com.example.muzeumokfx;

import javafx.collections.FXCollections;
import javafx.application.Platform;
import javafx.fxml.FXML;
import javafx.scene.control.*;
import javafx.stage.FileChooser;

import java.io.File;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

public class HelloController {

    // Egy muzeumlatogatas rekord
    private static class Latogatas {
        String nev;        // visit_name
        String muzeum;     // museum_name
        String varos;      // city
        String tipus;      // type_name
        double idotartam;  // visit_time

        Latogatas(String nev, String muzeum, String varos, String tipus, double idotartam) {
            this.nev = nev;
            this.muzeum = muzeum;
            this.varos = varos;
            this.tipus = tipus;
            this.idotartam = idotartam;
        }
    }

    @FXML private RadioButton rbCity;
    @FXML private RadioButton rbType;
    @FXML private ListView<String> leftList;
    @FXML private ListView<String> rightList;

    private final List<Latogatas> latogatasok = new ArrayList<>();

    // Az FXML betoltese utan automatikusan lefut
    @FXML
    public void initialize() {
        leftList.getSelectionModel().selectedItemProperty()
                .addListener((obs, oldV, newV) -> refreshRightList(newV));
    }

    // Fajl / Megnyitas
    @FXML
    private void onOpen() {
        FileChooser chooser = new FileChooser();
        chooser.setTitle("CSV fajl megnyitasa");
        chooser.getExtensionFilters().add(
                new FileChooser.ExtensionFilter("CSV fajlok", "*.csv"));
        File file = chooser.showOpenDialog(leftList.getScene().getWindow());
        if (file != null) {
            loadData(file);
            refreshLeftList();
        }
    }

    // Fajl / Kilepes
    @FXML
    private void onExit() {
        Platform.exit();
    }

    // Sugo / Nevjegy
    @FXML
    private void onAbout() {
        Alert alert = new Alert(Alert.AlertType.INFORMATION);
        alert.setTitle("Nevjegy");
        alert.setHeaderText("MuzeumLatogatasokGUI");
        alert.setContentText("Muzeumlatogatasi adatok megjelenitese.\n"
                + "Keszult JavaFX-szel.");
        alert.showAndWait();
    }

    // Radiogomb valtas
    @FXML
    private void onRadioChange() {
        refreshLeftList();
    }

    // CSV betoltese
    // Oszlopok: visit_name, description, visit_time, museum_name, city, type_name
    private void loadData(File file) {
        latogatasok.clear();
        try {
            List<String> sorok = Files.readAllLines(file.toPath(), StandardCharsets.UTF_8);
            for (String sor : sorok) {
                if (sor.isEmpty() || sor.startsWith("visit_name")) {
                    continue;
                }
                try {
                    String[] s = parseCsvLine(sor);
                    if (s.length < 6) {
                        continue;
                    }
                    String nev = s[0].trim();
                    double idotartam = Double.parseDouble(s[2].trim());
                    String muzeum = s[3].trim();
                    String varos = s[4].trim();
                    String tipus = s[5].trim();
                    latogatasok.add(new Latogatas(nev, muzeum, varos, tipus, idotartam));
                } catch (Exception ex) {
                    // Hibas sort kihagyjuk
                }
            }
        } catch (IOException ex) {
            Alert alert = new Alert(Alert.AlertType.ERROR,
                    "Hiba a fajl olvasasakor: " + ex.getMessage());
            alert.showAndWait();
        }
    }

    // CSV sor darabolasa idezojelek figyelembevetelevel
    // (a description mezoben lehet vesszo idezojelek kozott)
    private String[] parseCsvLine(String line) {
        List<String> mezok = new ArrayList<>();
        StringBuilder aktualis = new StringBuilder();
        boolean idezojelben = false;
        for (int i = 0; i < line.length(); i++) {
            char c = line.charAt(i);
            if (c == '"') {
                idezojelben = !idezojelben;
            } else if (c == ',' && !idezojelben) {
                mezok.add(aktualis.toString());
                aktualis.setLength(0);
            } else {
                aktualis.append(c);
            }
        }
        mezok.add(aktualis.toString());
        return mezok.toArray(new String[0]);
    }

    // Bal oldali lista frissitese a kivalasztott radiogomb szerint
    private void refreshLeftList() {
        List<String> items;
        if (rbCity.isSelected()) {
            // Varosok rádiógomb: varosnevek novekvo sorrendben
            items = latogatasok.stream()
                    .map(l -> l.varos)
                    .distinct()
                    .sorted()
                    .collect(Collectors.toList());
        } else {
            // Tipusok rádiógomb: tipusok abc sorrendben
            items = latogatasok.stream()
                    .map(l -> l.tipus)
                    .distinct()
                    .sorted()
                    .collect(Collectors.toList());
        }
        leftList.setItems(FXCollections.observableArrayList(items));
        rightList.getItems().clear();
    }

    // Jobb oldali lista frissitese a bal oldali kivalasztas alapjan
    private void refreshRightList(String selected) {
        rightList.getItems().clear();
        if (selected == null) {
            return;
        }
        List<String> items;
        if (rbCity.isSelected()) {
            // Varos kivalasztva -> az adott varoshoz tartozo latogatasok
            items = latogatasok.stream()
                    .filter(l -> l.varos.equals(selected))
                    .map(l -> l.nev + " - " + l.muzeum + " (" + l.idotartam + " ora)")
                    .collect(Collectors.toList());
        } else {
            // Tipus kivalasztva -> az adott tipushoz tartozo latogatasok
            items = latogatasok.stream()
                    .filter(l -> l.tipus.equals(selected))
                    .map(l -> l.nev + " - " + l.muzeum + " (" + l.idotartam + " ora)")
                    .collect(Collectors.toList());
        }
        rightList.setItems(FXCollections.observableArrayList(items));
    }
}