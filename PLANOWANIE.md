# Jak zapisać nowy tydzień w arkuszu

Instrukcja dla Claude na polecenie „Zaplanuj kolejny tydzień”. Aplikacja czyta arkusz „Agent obiadowy – baza”.
Kolejność jest ważna: `Status` tygodnia ustaw na „Opublikowany” na samym końcu, bo dopiero wtedy aplikacja go pokaże.

## Stałe zasady spiżarni i zakupów (ustalone przez domowników 27.12.2026)

Te same zasady są w arkuszu, w zakładce Ustawienia. Obowiązują zawsze, chyba że domownik poprosi inaczej.

- **Mięso:** zawsze na listę zakupów. Nie ma go na zapas i nie śledzimy go w Spiżarni.
- **Nabiał, jajka, sery, typowe warzywa, pieczywo:** zawsze na listę. Nie odejmuj ich na podstawie Spiżarni i nie licz sztuk.
- **Przyprawy:** na listę, jeśli wymaga ich przepis. Nie śledź ich. Domownicy odhaczają te, które mają.
- **Olej, oliwa, masło:** jak przyprawy. Zakładaj, że są w domu.
- **Składniki nietypowe,** także nietypowy tłuszcz lub przyprawa: zawsze na listę, potem nie trzeba ich pilnować.
- **Lista zakupów** ma być wyczerpująca wobec przepisów. Pomijaj lub zmniejszaj tylko produkty śledzone, których w Spiżarni wystarczy.
- **Spiżarnia** śledzi trwałe zapasy: makarony, ryż, kasze, strączki, konserwy, sosy i podobne.

## Stała zasada przepisów (ustalona przez domowników 27.12.2026)

- **Tylko drugie dania.** Zupa to nie obiad, więc nie planuj zup, także jako dodatku.
- **Obiad jest jednodaniowy** i sam ma dostarczyć wartość odżywczą pełnego posiłku: źródło białka, dodatek skrobiowy i warzywa.
- Punkt odniesienia przyjęty przez Claude, do zmiany przez domowników: około 400–600 kcal i co najmniej 25 g białka na 1 porcję. Lżejsze przepisy uzupełnij, np. większą porcją kaszy lub warzyw.
- Nadal obowiązują preferencje i ograniczenia z zakładki Rodzina.

## Kroki

1. Przeczytaj: Rodzina, Harmonogram domyślny i Harmonogram tygodnia (wpis na dany dzień ma pierwszeństwo), Spiżarnia, Sprzęt, Ustawienia, Oceny, Historia.
2. Rozlicz poprzedni tydzień: za dania „Ugotowane” odejmij składniki ze Spiżarni, a produkty kupione do przepisów dodaj tylko w części, która została. Dotyczy to wyłącznie produktów śledzonych (zasady wyżej). Dopisane ręcznie zapasy (działy: Produkty suche, Konserwy i sosy, Mrożonki, Chemia i dom, Inne) są już w Spiżarni, dodał je skrypt. Dania przepisz do Historii.
3. Wybierz dania. Średnia ocen od 4 w górę: chętnie powtarzaj. Poniżej 3: nie powtarzaj. W dni robocze gotowanie do 60 minut, danie najwyżej na 2 dni.
4. `Tygodnie`: nowy wiersz, `Od` to poniedziałek, `Status` = Szkic.
5. `Przepisy`: nowe dania z kolejnym ID (P11, P12…).
   - `Typ`: miska, ryba, makaron, pieczen, pulpety albo zapiekanka. `Kolory`: dwa kody, np. `#e3c58d, #e07b2e`.
   - `Kcal`, `Białko (g)`, `Tłuszcz (g)`, `Węglowodany (g)`: na 1 porcję, orientacyjnie.
   - `Składniki`: w każdym wierszu komórki `nazwa | ilość | jednostka | dział`.
   - `Przygotowanie`: jeden krok w wierszu komórki. Zawsze podaj wielkość krojenia, moc palnika, czas i po czym poznać, że gotowe.
     Piekarnik: temperatura, góra-dół lub termoobieg, poziom, czas. Mr Cuisine: krok zaczyna się od `Mr Cuisine:` i podaje tryb, czas, temperaturę, prędkość, lewe obroty i miarkę.
   - Granice Mr Cuisine: temperatura do 130°C, lewe obroty tylko przy prędkości 1–3, przypiekanie do 500 g i 14 minut, para: 1 litr wody i stałe 120°C, najwyżej 3 litry (2,5 litra przy prędkości 10). Przed miksowaniem gorącego sosu temperatura na 0.
6. `Plan tygodnia`: jeden wiersz na dzień, dopisz pod poprzednimi. `ID przepisu`, `Dzień dania` (1 lub 2), `Starcza na (dni)`, `Kto je` po przecinku, `Status` = Zaplanowane. Nie kasuj starych tygodni, kalendarz je pokazuje.
7. `Lista zakupów`: `ID` w postaci `L<miesiąc><dzień>-<nr>`, `Tydzień` = data poniedziałku. Zastosuj stałe zasady z góry: pomiń tylko produkty śledzone, których w Spiżarni wystarczy, a przy brakach wpisz różnicę. Nie zmieniaj wierszy z wypełnioną kolumną `Dopisane`.
   Działy: Warzywa i owoce, Mięso i ryby, Nabiał i jajka, Pieczywo, Produkty suche, Konserwy i sosy, Przyprawy i tłuszcze, Mrożonki, Chemia i dom, Inne.
8. Ustaw `Status` tygodnia na „Opublikowany”.

Nigdy nie wpisuj niczego w kolumnę `Status` w Spiżarni, bo jest tam formuła. Daty zapisuj jako daty. Danych z zakładki Rodzina nie kopiuj do innych zakładek ani do repozytorium.

Zakładka `Dziennik` zapisuje logowania i czynności domowników (Kiedy, Kto, Czynność, Szczegóły). Służy do statystyk używania aplikacji. Skrypt tylko do niej dopisuje, więc nie zmieniaj nazwy ani kolejności kolumn.
