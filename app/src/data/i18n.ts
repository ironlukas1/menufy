import type { Language } from "@/proto/ProtoContext";
import { cloneElement, createElement, Fragment, isValidElement, type ReactNode } from "react";

const en: Record<string, string> = {
  "Účet a predvoľby": "Account and preferences", "Účet": "Account", "Používateľské meno": "Username", "Toto meno sa zobrazí pri nových recenziách.": "This name will appear on your new reviews.",
  "Používateľské meno bolo uložené.": "Username saved.", "Ukladáme…": "Saving…", "Uložiť meno": "Save name", "Aktuálny e-mail": "Current email",
  "Zmeniť e-mail": "Change email", "Zabezpečenie": "Security", "Nové heslo": "New password", "Potvrdiť nové heslo": "Confirm new password",
  "Heslo bolo zmenené.": "Password changed.", "Zmeniť heslo": "Change password", "Predvoľby": "Preferences", "Jazyk": "Language",
  "Vyberte jazyk aplikácie": "Choose the app language", "Tmavý režim": "Dark mode", "Použiť systémové nastavenie": "Use system setting", "Push a e-mailové upozornenia": "Push and email notifications",
  "Časté otázky": "Frequently asked questions", "Podpora a právne informácie": "Support and legal information", "Môj podnik": "My restaurant", "Otvoriť menu": "Open menu",
  "Zavrieť menu": "Close menu", "Fotogaléria": "Photo gallery", "Zväčšiť fotku": "Enlarge photo", "Obľúbené": "Favorites",
  "Uložené reštaurácie": "Saved restaurants", "uložených": "saved", "Zatiaľ nemáte žiadne obľúbené": "You don't have any favorites yet", "Kliknite na srdce pri reštaurácii a nájdete ju tu.": "Tap the heart on a restaurant to save it here.",
  "Prezrieť menu": "Browse menus", "Centrum upozornení": "Notification center", "Vymazať všetky": "Clear all", "Nastaviť upozornenia": "Notification settings",
  "Zobraziť menu": "View menu", "Odstrániť upozornenie:": "Remove notification:", "Žiadne upozornenia": "No notifications", "Keď bude niečo nové, uvidíte to tu.": "New notifications will appear here.",
  "Denné menu": "Daily menu", "Ponuka": "Offer", "Systém": "System", "Načítavame reštauráciu…": "Loading restaurant…",
  "Reštaurácia sa nenašla": "Restaurant not found", "Späť na výsledky": "Back to results", "Hodnotenie z Google Maps ↓": "Google Maps rating ↓", "Kontakt": "Contact",
  "Zobraziť na mape": "Show on map", "Otváracie hodiny": "Opening hours", "Otváracie hodiny zatiaľ neboli uvedené.": "Opening hours have not been listed yet.", "Donáška k dispozícii": "Delivery available",
  "Reštaurácia donášku neposkytuje.": "This restaurant does not offer delivery.", "Menu": "Menu", "Stále menu": "Regular menu", "Na tento deň zatiaľ nebolo zverejnené menu.": "No menu has been published for this day yet.",
  "Menu zverejňuje reštaurácia.": "The restaurant publishes this menu.", "Denné menu sa aktualizuje automaticky každé ráno.": "The daily menu is updated automatically every morning.", "Stále menu zatiaľ nebolo zverejnené.": "No regular menu has been published yet.", "Reštaurácia zatiaľ nepridala fotografie.": "The restaurant hasn't added any photos yet.",
  "Mapa reštaurácií": "Restaurant map", "Zavrieť mapu": "Close map", "Použiť moju polohu": "Use my location", "Zisťujeme polohu…": "Finding your location…",
  "Filtre": "Filters", "Filtrovať ponuku": "Filter menus", "Prispôsobte si výsledky podľa vašich preferencií": "Customize results to your preferences", "Zavrieť filtre": "Close filters",
  "Deň": "Day", "Mesto": "City", "Vyhľadať mesto podľa názvu alebo písmena": "Find a city by name or letter", "Mestská časť": "District",
  "Kuchyňa": "Cuisine", "Bez alergénov": "Exclude allergens", "(vylúčiť jedlá obsahujúce)": "(exclude dishes containing)", "Max. cena:": "Max price:",
  "bez limitu": "no limit", "Maximálna cena": "Maximum price", "Otvorené o": "Open at", "Kedykoľvek": "Any time",
  "Teraz": "Now", "Hodnotenie": "Rating", "Akékoľvek hodnotenie": "Any rating", "Len s donáškou": "Delivery only",
  "Zrušiť filtre": "Clear filters", "Použiť filtre": "Apply filters", "Polohu nemáme k dispozícii": "Location unavailable", "Zobrazujeme okolie centra mesta. Vyberte mesto a mestskú časť v Filtroch.": "Showing the city center area. Choose a city and district in Filters.",
  "Vybrať": "Choose", "Zatvorené": "Closed", "Slovenská": "Slovak", "Talianska": "Italian",
  "Ázijská": "Asian", "Vegánska": "Vegan", "Stredomorská": "Mediterranean", "Mäsová": "Meat",
  "Ryby": "Fish", "Obilniny obsahujúce lepok": "Gluten-containing cereals", "Kôrovce": "Crustaceans", "Vajcia": "Eggs",
  "Arašidy": "Peanuts", "Sójové bôby": "Soybeans", "Mlieko": "Milk", "Orechy": "Tree nuts",
  "Zeler": "Celery", "Horčica": "Mustard", "Sezam": "Sesame", "Oxid siričitý a siričitany": "Sulphur dioxide and sulphites",
  "Vlčí bôb": "Lupin", "Mäkkýše": "Molluscs", "Vymazať vyhľadávanie": "Clear search", "Dnešné menu": "Today's menu",
  "Zajtra": "Tomorrow", "Otvoriť mapu": "Open map", "miest": "places", "Zisťujeme vašu polohu. Povoľte prístup v prehliadači.": "Finding your location. Allow access in your browser.",
  "Skúsiť znova": "Try again", "Vyberte mesto": "Choose a city", "Hľadať mesto…": "Search cities…", "Hľadať mesto": "Search cities",
  "Vymazať hľadanie": "Clear search", "Vybrať mesto podľa písmena": "Choose a city by letter", "Žiadne mesto neodpovedá hľadaniu.": "No cities match your search.", "Nie ste prihlásený": "You are not signed in",
  "Prihláste sa a nastavíte si e-mail, heslo a upozornenia.": "Sign in to manage your email, password, and notifications.", "Vaše meno alebo prezývka": "Your name or nickname", "Min. 8 znakov, 1 veľké písmeno, 1 číslo": "At least 8 characters, 1 uppercase letter, 1 number", "Zopakujte nové heslo": "Repeat your new password",
  "Denné súhrny menu": "Daily menu summaries", "Každé ráno prehľad menu vašich obľúbených.": "A morning roundup of menus from your favorites.", "Upozornenia obľúbených reštaurácií": "Favorite restaurant alerts", "Keď obľúbená reštaurácia zverejní menu.": "When a favorite restaurant publishes a menu.",
  "Promo a marketingové novinky": "Promotions and marketing news", "Napíšte nám": "Contact us", "Ďakujeme, správu sme prijali. Ozveme sa do 2 pracovných dní.": "Thanks, we received your message. We'll reply within 2 business days.", "Čo vám chýba, alebo čo nefunguje?": "What are you missing, or what isn't working?",
  "Odoslať": "Send", "Podmienky používania": "Terms of use", "Ochrana osobných údajov": "Privacy policy", "Akcie s účtom": "Account actions",
  "Odhlásiť sa": "Sign out", "Zmazať účet": "Delete account", "Na novú adresu pošleme overovací odkaz.": "We'll send a verification link to the new address.", "Uložiť": "Save",
  "Zmazať účet?": "Delete account?", "Tento krok je nevratný. Zmažeme váš účet, obľúbené reštaurácie aj hodnotenia.": "This action can't be undone. Your account, favorite restaurants, and reviews will be deleted.", "Áno, zmazať účet": "Yes, delete account", "Ak je nová adresa dostupná, poslali sme na ňu overovací odkaz. Skontrolujte schránku.": "If the new address is available, we sent a verification link. Check your inbox.",
  "Ako často sa menu aktualizuje?": "How often is the menu updated?", "Reštaurácie zverejňujú denné menu každé ráno. Aktualizácie sa zobrazia okamžite.": "Restaurants publish daily menus every morning. Updates appear immediately.", "Ako zistím alergény?": "How can I check for allergens?", "Pri každom jedle nájdete zoznam alergénov podľa názvu. V Filtroch môžete vybrať tie, ktoré chcete vylúčiť.": "Each dish lists its allergens. Use Filters to exclude allergens.",
  "Je menufy spoplatnené?": "Does Menufy charge a fee?", "Nie, pre používateľov aj reštaurácie je služba v úvodnej fáze zadarmo.": "No. The service is free for users and restaurants during its launch phase.", "Každý deň dobrá voľba.": "A good choice every day.", "Vlastníš reštauráciu?": "Own a restaurant?",
  "Právne informácie": "Legal information", "Niečo sa pokazilo. Skúste stránku obnoviť.": "Something went wrong. Try refreshing the page.", "Obnoviť stránku": "Refresh page", "Zobraziť kontakt": "View contact",
  "Zobraziť otváracie hodiny": "View opening hours", "Domov": "Home", "Uložené": "Saved", "Upozornenia": "Notifications",
  "Nastavenia": "Settings", "Prihlásiť sa": "Sign in", "Hlavná navigácia": "Main navigation", "Môj účet": "My account",
  "Dobrý obed je bližšie, než si myslíte": "A great lunch is closer than you think", "Čo si dáte dnes?": "What are you having today?", "Objavte najlepšie denné menu vo vašom okolí. Čerstvé, prehľadné a bez zdĺhavého hľadania.": "Discover the best daily menus nearby. Fresh, clear, and easy to find.", "Hľadať jedlo (napr. sviečková) alebo reštauráciu…": "Search for a dish (e.g. roast beef) or restaurant…",
  "Hľadať jedlo alebo reštauráciu": "Search for a dish or restaurant", "Hľadať": "Search", "Reštaurácie": "Restaurants", "Jedlá": "Dishes",
  "napr.": "e.g.", "Menu vo vašom okolí": "Menus near you", "dnešné menu": "today's menu", "Skryť všetky menu": "Hide all menus",
  "Zobraziť všetky menu": "Show all menus", "Zoradiť výsledky": "Sort results", "Podľa komunity menufy": "By Menufy community rating", "Najnižšia cena": "Lowest price",
  "Len obľúbené": "Favorites only", "Najbližšie": "Nearest", "Najbližšie k centru": "Nearest to city center", "Všetky časti": "All districts",
  "Zrušiť": "Clear", "Nenašli sme vhodné menu": "No matching menus found", "Skúste upraviť vyhľadávanie alebo zrušiť niektoré filtre.": "Try changing your search or removing some filters.", "Dnes": "Today",
  "Donáška": "Delivery", "Objednať cez": "Order with", "Detail reštaurácie": "Restaurant details", "Zobraziť detail reštaurácie": "View restaurant details",
  "Alergény": "Allergens", "jedlo": "dish", "jedlá": "dishes", "jedál": "dishes",
  "nezverejňuje": "not published", "Žiadne jedlo nevyhovuje filtrom.": "No dishes match your filters.", "Denné menu nezverejňuje. Ponuku nájdete u donáškovej služby.": "No daily menu is published. Check the delivery service for the menu.", "Odstrániť z obľúbených": "Remove from favorites",
  "Pridať do obľúbených": "Add to favorites", "Hodnotenie členov menufy": "Menufy member rating", "Zobraziť adresu": "View address", "Skryť heslo": "Hide password",
  "Zobraziť heslo": "Show password", "Toto meno sa zobrazí pri vašich recenziách.": "This name will appear on your reviews.", "Heslo": "Password", "Min. 8 znakov, aspoň 1 veľké písmeno a 1 číslo.": "At least 8 characters, 1 uppercase letter, and 1 number.",
  "Potvrdiť heslo": "Confirm password", "E-mail": "Email", "Registrovať": "Create account", "Zabudli ste heslo?": "Forgot your password?",
  "Poslať odkaz znova": "Resend link", "Odkaz sme poslali znova": "We sent the link again", "Poslať overovací e-mail znova": "Resend verification email", "Overte e-mail": "Verify your email",
  "Odosielame…": "Sending…", "Obnoviť heslo": "Reset password", "Ak účet existuje, poslali sme vám odkaz na obnovenie hesla. Skontrolujte schránku.": "If an account exists, we sent a password reset link. Check your inbox.", "Požiadať o nový odkaz": "Request a new link",
  "Uložiť heslo": "Save password", "Overujeme e-mail…": "Verifying email…", "E-mail overený": "Email verified", "Váš účet je aktívny a ste prihlásený.": "Your account is active and you are signed in.",
  "Pokračovať": "Continue", "Overenie zlyhalo": "Verification failed", "Prihlásenie majiteľa": "Owner sign in", "Vitajte späť": "Welcome back",
  "Účet majiteľa reštaurácie": "Restaurant owner account", "Vytvoriť účet": "Create account", "Registrovať sa": "Sign up", "Používateľské meno musí mať 2 až 60 znakov.": "Username must be between 2 and 60 characters.",
  "Zadané heslá sa nezhodujú.": "The passwords do not match.", "Heslo musí mať min. 8 znakov, aspoň 1 veľké písmeno a 1 číslo.": "Password must be at least 8 characters and include an uppercase letter and a number.", "E-mail ešte nie je overený. Skontrolujte schránku.": "Your email isn't verified yet. Check your inbox.", "Zadané heslo nezodpovedá zadanému e-mailu.": "That password doesn't match the email address.",
  "E-mailová adresa je už zaregistrovaná.": "This email address is already registered.", "Pri tejto akcii sa musíte prihlásiť.": "You need to sign in to do this.", "Po prihlásení pridáte svoju reštauráciu a pripravíte menu. Podnik zverejníme po schválení.": "After signing in, you can add your restaurant and prepare its menu. It will go public after approval.", "Neplatný odkaz": "Invalid link",
  "Zadajte a potvrďte nové heslo.": "Enter and confirm your new password.", "Overujeme odkaz…": "Verifying link…", "Poloha": "Location", "Otvoriť v mapách": "Open in Maps",
  "Poloha reštaurácie nie je k dispozícii.": "Restaurant location is unavailable.", "Hodnotenia": "Reviews", "Komunita menufy": "Menufy community", "Načítavame…": "Loading…",
  "Hodnotenia nie sú dostupné": "Reviews are unavailable", "Ďakujeme! Vaša recenzia bola zverejnená.": "Thank you! Your review has been published.", "Navštívili ste túto reštauráciu? Podeľte sa o svoju skúsenosť.": "Have you visited this restaurant? Share your experience.", "Vaše hodnotenie už bolo pridané. Ďakujeme za vašu skúsenosť.": "You've already submitted a review. Thank you for sharing your experience.",
  "Pridať recenziu": "Write a review", "Vaše hodnotenie": "Your rating", "Recenziu zverejníte ako": "Your review will be posted as", "Vaša skúsenosť": "Your experience",
  "Ako vám chutilo? Aká bola obsluha a atmosféra?": "How was the food, service, and atmosphere?", "Zverejniť recenziu": "Publish review", "Načítavame recenzie…": "Loading reviews…", "Recenzie sa nepodarilo načítať.": "Couldn't load reviews.",
  "Vaša recenzia": "Your review", "Zatiaľ žiadne recenzie. Buďte prvý, kto pridá svoju skúsenosť.": "No reviews yet. Be the first to share your experience.", "Vyberte hodnotenie od 1 do 5 hviezdičiek.": "Choose a rating from 1 to 5 stars.", "Recenzia musí mať 10 až 2 000 znakov.": "Review must be between 10 and 2,000 characters.",
  "Túto reštauráciu ste už hodnotili. Obnovte stránku a zobrazte svoju recenziu.": "You've already reviewed this restaurant. Refresh the page to see your review.", "Recenziu sa nepodarilo uložiť. Skontrolujte prihlásenie a skúste znova.": "Couldn't save your review. Check your sign-in and try again.", "Menufy pre reštaurácie": "Menufy for restaurants", "Správa reštaurácie": "Restaurant management",
  "Vaše reštaurácie a menu na jednom mieste.": "Your restaurants and menus in one place.", "Pridajte svoj podnik a dostaňte svoje menu k ľuďom vo vašom okolí.": "Add your restaurant and show your menu to people nearby.", "Vytvoriť účet majiteľa": "Create an owner account", "Už mám účet": "I already have an account",
  "Zaregistrujte svoj podnik": "Register your restaurant", "Vyplňte údaje o reštaurácii, IČO a kontakt.": "Enter your restaurant details, company ID, and contact information.", "Overíme vašu žiadosť": "We'll review your application", "Reštaurácia sa zobrazí návštevníkom až po schválení.": "Your restaurant will appear to visitors after approval.",
  "Spravujte svoje menu": "Manage your menu", "Pridávajte jedlá, ceny a alergény. Koncepty si pripravíte vopred.": "Add dishes, prices, and allergens. Prepare drafts in advance.", "Moje reštaurácie": "My restaurants", "Obnoviť stav": "Refresh status",
  "Zavrieť formulár": "Close form", "+ Pridať reštauráciu": "+ Add restaurant", "Načítavame vaše reštaurácie…": "Loading your restaurants…", "Portál sa nepodarilo načítať. Skúste obnoviť stav.": "Couldn't load the portal. Try refreshing the status.",
  "Pridať reštauráciu": "Add restaurant", "Žiadosť skontroluje administrátor. Kontaktné údaje sa po schválení zobrazia pri reštaurácii.": "An administrator will review your application. Contact details will appear on the restaurant page after approval.", "Názov reštaurácie": "Restaurant name", "8 číslic": "8 digits",
  "Adresa": "Address", "Ulica a číslo": "Street and number", "Kontaktný e-mail": "Contact email", "Telefón": "Phone",
  "Krátky popis": "Short description", "Čím je vaša kuchyňa výnimočná?": "What makes your cuisine special?", "Poloha reštaurácie na mape": "Restaurant location on the map", "Kliknite na mapu a označte presnú polohu podniku. Súradnice môžete zadať aj ručne.": "Click the map to set your restaurant's exact location, or enter coordinates manually.",
  "Zemepisná šírka": "Latitude", "Zemepisná dĺžka": "Longitude", "Odoslať na schválenie": "Submit for approval", "Zobraziť verejný profil →": "View public profile →",
  "Vaša reštaurácia zatiaľ nie je verejná. Čakáme na overenie administrátorom.": "Your restaurant isn't public yet. It is awaiting administrator review.", "Reštaurácia nebola zverejnená. Ak potrebujete preveriť žiadosť, obráťte sa na administrátora Menufy.": "The restaurant was not published. Contact a Menufy administrator if you need to follow up.", "Nastavenia reštaurácie": "Restaurant settings", "Administrácia": "Administration",
  "Žiadosti na schválenie": "Applications awaiting approval", "Žiadne čakajúce žiadosti.": "No applications are awaiting review.", "Schváliť reštauráciu": "Approve restaurant", "Zamietnuť žiadosť": "Reject application",
  "Čaká na schválenie": "Pending approval", "Schválená": "Approved", "Nezverejnená": "Unpublished", "Máte neuložené zmeny. Chcete ich zahodiť?": "You have unsaved changes. Discard them?",
  "Skontrolujte názov, adresu, telefón a osemmiestne IČO.": "Check the restaurant name, address, phone, and 8-digit company ID.", "Označte polohu reštaurácie na mape alebo zadajte platné súradnice.": "Mark the restaurant on the map or enter valid coordinates.", "Žiadosť bola odoslaná. Po overení reštauráciu zverejníme. Zatiaľ si môžete pripraviť menu.": "Your application was submitted. We'll publish the restaurant after review. You can prepare its menu in the meantime.", "Žiadosť sa nepodarilo odoslať. Skontrolujte údaje a pripojenie a skúste znova.": "Couldn't submit the application. Check the details and your connection, then try again.",
  "Rozhodnutie sa nepodarilo uložiť. Obnovte zoznam a skúste znova.": "Couldn't save the decision. Refresh the list and try again.", "Vaše menu": "Your menus", "Vyberte menu, ktoré chcete upraviť, alebo vytvorte nové.": "Choose a menu to edit, or create a new one.", "Vytvoriť nové menu": "Create a new menu",
  "Máte neuložené zmeny. Chcete ich zahodiť a vrátiť sa na zoznam menu?": "You have unsaved changes. Discard them and return to the menu list?", "Menu bolo uložené a zverejnené.": "Menu saved and published.", "Koncept menu bol uložený.": "Menu draft saved.", "Menu sa nepodarilo uložiť. Skontrolujte pripojenie a stav schválenia reštaurácie a skúste znova.": "Couldn't save the menu. Check your connection and restaurant approval status, then try again.",
  "Každé jedlo potrebuje názov (2–120 znakov) a cenu od 0 do 1 000 € s najviac dvoma desatinnými miestami.": "Each dish needs a name (2–120 characters) and a price from €0 to €1,000 with up to two decimal places.", "Všetky menu": "All menus", "Koncepty": "Drafts", "Zverejnené": "Published",
  "Koncept": "Draft", "Upraviť menu": "Edit menu", "Nové menu": "New menu", "Menu si môžete uložiť ako koncept. Zverejníte ho po schválení reštaurácie.": "You can save the menu as a draft. It can be published after your restaurant is approved.",
  "Dátum menu": "Menu date", "Stále menu už máte vytvorené.": "You already have a regular menu.", "Na tento deň už máte vytvorené menu.": "You already have a menu for this day.", "Môžete ho otvoriť a upraviť.": "You can open it and make changes.",
  "Otvoriť existujúce menu": "Open existing menu", "Pokračovať a pridať jedlá": "Continue and add dishes", "Jedlo": "Dish", "Odstrániť jedlo": "Remove dish",
  "Názov jedla": "Dish name", "Napr. Kurací rezeň so zemiakovou kašou": "e.g. Chicken schnitzel with mashed potatoes", "Cena (€)": "Price (€)", "Hmotnosť / objem": "Weight / volume",
  "Popis": "Description", "Kategória": "Category", "Polievka, Menu 1, Vege…": "Soup, Menu 1, Veggie…", "+ Pridať ďalšie jedlo": "+ Add another dish",
  "jedlo v menu": "dish in menu", "jedlá v menu": "dishes in menu", "jedál v menu": "dishes in menu", "Uložením konceptu sa menu stiahne z verejnej ponuky.": "Saving as a draft will remove this menu from public listings.",
  "Koncept vidíte iba vy. Zverejnené menu uvidia návštevníci.": "Only you can see drafts. Visitors can see published menus.", "Uložiť koncept": "Save draft", "Uložiť a zverejniť": "Save and publish", "Späť": "Back",
  "Posledná aktualizácia:": "Last updated:", "Obsah": "Contents", "Pozrite si aj": "See also", "Ochranu osobných údajov": "Privacy policy",
  "Tieto podmienky upravujú používanie webovej a mobilnej aplikácie menufy. Používaním služby vyjadrujete súhlas s nimi.": "These terms govern the use of the Menufy website and mobile app. By using the service, you agree to these terms.", "Čo je menufy": "About Menufy", "menufy prehľadne zobrazuje denné a stále menu reštaurácií vo vašom okolí. Služba je pre používateľov bezplatná a funguje aj bez registrácie. Registrácia je potrebná iba pre obľúbené reštaurácie a upozornenia.": "Menufy provides a clear view of daily and regular menus from nearby restaurants. The service is free and can be used without registering. An account is only needed for saved restaurants and notifications.", "Používateľský účet": "User account",
  "Pri registrácii uveďte platný e-mail. Heslo si chráňte a nezdieľajte ho.": "Provide a valid email address when registering. Keep your password safe and don't share it.", "Za činnosť vo svojom účte zodpovedáte vy.": "You are responsible for activity on your account.", "Účet môžete kedykoľvek zrušiť v Nastaveniach v časti Akcie s účtom.": "You can delete your account at any time under Settings → Account actions.", "Menu, ceny a alergény": "Menus, prices, and allergens",
  "Menu, ceny, otváracie hodiny a údaje o alergénoch zverejňujú samotné reštaurácie. menufy ich preberá bez úprav a nezaručuje ich úplnosť ani správnosť.": "Restaurants provide their own menus, prices, opening hours, and allergen information. Menufy displays this information as submitted and cannot guarantee that it is complete or accurate.", "Ak máte potravinovú alergiu alebo intoleranciu, zloženie jedla si vždy overte priamo v reštaurácii.": "If you have a food allergy or intolerance, always confirm a dish's ingredients directly with the restaurant.", "Objednávky a donáška": "Orders and delivery", "menufy nepredáva jedlo ani nesprostredkúva platby. Objednávku, donášku aj reklamácie riešite priamo s reštauráciou alebo s donáškovou službou, ktorú si zvolíte.": "Menufy does not sell food or process payments. Orders, delivery, and complaints are handled directly with the restaurant or the delivery service you choose.",
  "Zakázané konanie": "Prohibited conduct", "Automatizované sťahovanie obsahu (scraping) bez nášho písomného súhlasu.": "Automated scraping of content without our written consent.", "Zásahy do bezpečnosti alebo fungovania služby.": "Interfering with the security or operation of the service.", "Vydávanie sa za inú osobu alebo reštauráciu.": "Impersonating another person or restaurant.",
  "Dostupnosť a zodpovednosť": "Availability and liability", "Službu poskytujeme tak, ako je. Snažíme sa o jej nepretržitú dostupnosť, no počas údržby alebo pri technických problémoch môže byť dočasne nedostupná. Za škodu spôsobenú nepresnými údajmi od reštaurácií nezodpovedáme.": "The service is provided as is. We aim to keep it available, but maintenance or technical issues may cause temporary interruptions. We are not liable for harm caused by inaccurate information supplied by restaurants.", "Zmeny podmienok": "Changes to these terms", "Podmienky môžeme meniť. O podstatných zmenách vás vopred upozorníme v aplikácii alebo e-mailom. Ďalším používaním služby po nadobudnutí účinnosti zmien s nimi súhlasíte.": "We may update these terms. We will notify you of material changes in advance through the app or by email. Continuing to use the service after changes take effect means you accept them.",
  "Hodnotenia označené Google Maps pochádzajú od spoločnosti Google a zobrazujú sa oddelene od recenzií členov menufy. Pri používaní tohto obsahu platia aj": "Ratings marked Google Maps are provided by Google and are shown separately from Menufy member reviews. Use of this content is also subject to", "ďalšie podmienky Google Maps": "additional Google Maps terms", "pravidlá ochrany súkromia spoločnosti Google": "Google's privacy policy", "Google hodnotenia sa načítavajú pri otvorení profilu reštaurácie a neukladáme ich do databázy menufy.": "Google ratings load when a restaurant profile is opened and are not stored in the Menufy database.",
  "Otázky a žiadosti nám pošlite cez formulár": "Send questions and requests using the form", "v Nastaveniach. Odpovieme do 2 pracovných dní.": "under Settings. We'll reply within 2 business days.", "Vaše údaje spracúvame len v rozsahu potrebnom na fungovanie menufy a v súlade s nariadením GDPR a zákonom č. 18/2018 Z. z.": "We process your personal data only as needed to operate Menufy, in accordance with the GDPR and Slovak Act No. 18/2018 Coll.", "Aké údaje spracúvame": "What information we process",
  "Účet:": "Account:", "e-mail a heslo (ukladáme ho len v zašifrovanej podobe).": "email address and password (stored only in encrypted form).", "Predvoľby:": "Preferences:", "obľúbené reštaurácie, nastavenia upozornení a vzhľadu.": "favorite restaurants, notification and appearance settings.",
  "Správy:": "Messages:", "obsah správ, ktoré nám pošlete cez formulár.": "the contents of messages you send through our form.", "Poloha:": "Location:", "používa sa iba vo vašom zariadení na výpočet vzdialenosti k reštauráciám. Neodosielame ju ani neukladáme.": "used only on your device to calculate distances to restaurants. We don't send or store it.",
  "Účel a právny základ": "Purpose and legal basis", "Vedenie účtu, obľúbené a upozornenia – plnenie zmluvy (čl. 6 ods. 1 písm. b GDPR).": "Account management, favorites, and notifications — performance of a contract (GDPR Article 6(1)(b)).", "Marketingové novinky – váš súhlas (čl. 6 ods. 1 písm. a GDPR), ktorý môžete kedykoľvek odvolať v Nastaveniach.": "Marketing updates — your consent (GDPR Article 6(1)(a)), which you can withdraw at any time in Settings.", "Bezpečnosť a prevádzka služby – oprávnený záujem (čl. 6 ods. 1 písm. f GDPR).": "Service security and operation — our legitimate interests (GDPR Article 6(1)(f)).",
  "Ako dlho údaje uchovávame": "How long we keep data", "Údaje účtu uchovávame, kým účet existuje. Po zrušení účtu ich vymažeme do 30 dní. Správy z kontaktného formulára uchovávame najviac 12 mesiacov.": "We keep account data while your account exists and delete it within 30 days after account deletion. Contact form messages are kept for no more than 12 months.", "Komu údaje poskytujeme": "Who we share data with", "Údaje nepredávame a nepoužívame ich na reklamu tretích strán. Prístup k nim má iba poskytovateľ hostingu, ktorý ich spracúva v našom mene a v rámci EÚ.": "We don't sell your data or use it for third-party advertising. It is accessible only to our hosting provider, which processes it on our behalf in the EU.",
  "Lokálne úložisko a cookies": "Local storage and cookies", "V prehliadači si ukladáme iba technické údaje potrebné na fungovanie: prihlásenie a zvolený vzhľad. Nepoužívame sledovacie ani reklamné cookies.": "We store only technical information needed to run the service in your browser: your sign-in and appearance preference. We don't use tracking or advertising cookies.", "Vaše práva": "Your rights", "Máte právo na prístup k svojim údajom, ich opravu, vymazanie, obmedzenie spracúvania, prenosnosť a právo namietať.": "You have the right to access, correct, or delete your data, restrict or object to its processing, and request data portability.",
  "Ak si myslíte, že údaje spracúvame nezákonne, môžete podať sťažnosť na": "If you believe we are processing your data unlawfully, you can lodge a complaint with the", "Úrad na ochranu osobných údajov SR": "Slovak Office for Personal Data Protection", "Meno sa nepodarilo uložiť. Skúste znova.": "Couldn't save the name. Try again.", "Heslo sa nepodarilo zmeniť. Skúste znova.": "Couldn't change the password. Try again.",
  "Zadajte platnú e-mailovú adresu.": "Enter a valid email address.", "E-mail sa nepodarilo zmeniť. Skúste znova.": "Couldn't change the email. Try again.", "Účet sa nepodarilo zmazať. Skúste to znova.": "Couldn't delete the account. Try again.", "Nový e-mail": "New email",
  "novy@email.sk": "new@email.com", "Správa": "Message", "Upravte údaje, ktoré návštevníci uvidia pri vašom podniku.": "Edit the information visitors see about your restaurant.", "Neuložené zmeny": "Unsaved changes",
  "Načítavame nastavenia…": "Loading settings…", "Nastavenia sa nepodarilo načítať.": "Couldn't load settings.", "Fotografia reštaurácie": "Restaurant photo", "Úvodná fotografia pre váš profil a zoznam reštaurácií.": "Cover photo for your profile and restaurant listings.",
  "Náhľad fotografie nie je dostupný": "Photo preview is unavailable", "Pridajte fotografiu svojho podniku": "Add a photo of your restaurant", "Vybrať inú fotografiu": "Choose another photo", "Vybrať fotografiu": "Choose a photo",
  "Odstrániť fotografiu": "Remove photo", "JPG, PNG alebo WebP, najviac 5 MB a 25 miliónov pixelov. Fotografia bude verejne dostupná. Zmena sa použije po uložení nastavení.": "JPG, PNG, or WebP, up to 5 MB and 25 megapixels. The photo will be publicly accessible. Changes take effect when you save settings.", "Načítavame fotografiu…": "Loading photo…", "Vybraná fotografia:": "Selected photo:",
  "Základné údaje": "Basic information", "Schválená reštaurácia": "Approved restaurant", "Reštaurácia zatiaľ nie je verejná": "Restaurant is not public yet", "Kontaktné údaje pre vašich hostí.": "Contact information for your guests.",
  "Webová stránka": "Website", "Adresa a poloha": "Address and location", "Kliknutím na mapu upravíte polohu podniku.": "Click the map to update your restaurant's location.", "Uveďte čas otvorenia pre každý deň.": "Enter opening hours for each day.",
  "otvorené od": "open from", "otvorené do": "open until", "Pridajte odkazy, cez ktoré si hostia môžu objednať jedlo.": "Add links where guests can order food.", "Reštaurácia poskytuje donášku": "Restaurant offers delivery",
  "Odkaz na": "Link to", "Nepovinné · odkaz na váš podnik": "Optional · link to your restaurant", "Ukladáme údaje a fotografiu…": "Saving details and photo…", "Máte neuložené zmeny": "You have unsaved changes",
  "Všetky nastavenia sú uložené": "All settings are saved", "Zahodiť zmeny": "Discard changes", "Uložiť nastavenia": "Save settings", "Zadajte platnú webovú adresu, napr. https://vasarestauracia.sk.": "Enter a valid website address, e.g. https://yourrestaurant.com.",
  "Skontrolujte názov, adresu a telefón reštaurácie.": "Check the restaurant name, address, and phone number.", "Pre uloženie odkazov najprv spustite v Supabase súbor supabase/restaurant_delivery.sql. Potom obnovte stránku.": "To save delivery links, first run supabase/restaurant_delivery.sql in Supabase, then reload the page.", "Nastavenia boli uložené. Zmeny sú viditeľné aj na verejnom profile.": "Settings saved. Changes are visible on the public profile.", "Nastavenia boli uložené. Reštaurácia bude verejná po schválení.": "Settings saved. The restaurant will be public after approval.",
  "Nastavenia sa nepodarilo uložiť. Vaše zmeny zostali vo formulári. Skúste znova.": "Couldn't save settings. Your changes are still in the form. Try again.", "Fotografiu sa nepodarilo načítať. Vyberte ju znova.": "Couldn't load the photo. Choose it again.", "Chcete zahodiť neuložené nastavenia reštaurácie?": "Discard unsaved restaurant settings?", "Google Maps zatiaľ nie sú prepojené.": "Google Maps aren't linked yet.",
  "Google hodnotenie momentálne nie je dostupné.": "Google ratings are currently unavailable.", "Google hodnotenie sa nepodarilo načítať.": "Couldn't load Google ratings.", "Načítavame hodnotenie…": "Loading rating…", "hodnotení": "ratings",
  "Zatiaľ bez hodnotení": "No ratings yet", "Ako Google kontroluje recenzie": "How Google checks reviews", "Hodnotenie z Google Maps": "Google Maps rating", "Prepojte presnú pobočku vášho podniku. Hodnotenia sa načítajú priamo z Google pri otvorení profilu.": "Link the exact branch of your restaurant. Ratings are fetched from Google when its profile is opened.",
  "Vložte Google Place ID (napríklad ChIJ…), nie GPS súradnice ani odkaz na mapu. Nájdete ho cez odkaz pod poľom.": "Enter a Google Place ID (for example, ChIJ…), not GPS coordinates or a Maps link. Use the link below the field to find it.", "Google Maps boli prepojené. Hodnotenie sa načíta na verejnom profile.": "Google Maps linked. The rating will appear on the public profile.", "Prepojenie Google Maps bolo odstránené.": "Google Maps link removed.", "Prepojenie sa nepodarilo uložiť. Skontrolujte Place ID a skúste znova.": "Couldn't save the link. Check the Place ID and try again.",
  "Nájsť Place ID vášho podniku ↗": "Find your restaurant's Place ID ↗", "Uložiť prepojenie Google Maps": "Save Google Maps link", "Žlté markery zodpovedajú zvolenému hodnoteniu": "Yellow markers match the selected rating", "Nájazdom na marker zobrazíte celý názov, kliknutím reštauráciu vyfiltrujete.": "Hover over a marker to see the full name, or click it to filter the restaurants.",
  "Zisťujeme vašu polohu…": "Finding your location…", "Zavrieť": "Close", "Predchádzajúca fotka": "Previous photo", "Ďalšia fotka": "Next photo",
  "Kliknutím označte polohu reštaurácie": "Click to mark the restaurant location", "Zabudnuté heslo": "Forgot password", "Zadajte e-mail a pošleme vám odkaz na obnovenie hesla.": "Enter your email and we'll send you a password reset link.", "Odkaz na obnovenie hesla nie je platný alebo už vypršal.": "The password reset link is invalid or has expired.",
  "Správa vybranej reštaurácie": "Manage selected restaurant", "IČO": "Company ID", "IČO:": "Company ID:", "Slovenčina": "Slovak",
  "Kód chyby:": "Error code:", "Identifikátor podniku z Google, nie GPS súradnice ani odkaz na mapu.": "A Google identifier for your business, not GPS coordinates or a Maps link.", "Zatiaľ môžete pripravovať koncepty. Menu zverejníte po schválení reštaurácie.": "You can prepare drafts for now. Menus can be published after your restaurant is approved.", "Načítavame menu…": "Loading menus…",
  "Menu sa nepodarilo načítať.": "Couldn't load menus.", "Zatiaľ bez jedál": "No dishes yet", "Pridajte jedlá, ceny a alergény. Menu si môžete najprv uložiť ako koncept.": "Add dishes, prices, and allergens. You can save the menu as a draft first.", "Späť na vaše menu": "Back to your menus",
  "Vyberte typ menu a deň, pre ktorý ho pripravujete.": "Choose a menu type and the day it is for.", "Aké menu chcete vytvoriť?": "What type of menu would you like to create?", "Ponuka na konkrétny deň": "Menu for a specific day", "Vaša ponuka bez dátumu": "Your menu without a date",
  "Vaša stála ponuka": "Your regular menu", "Kliknite na menu a upravte ho": "Select a menu to edit it", "Zatiaľ tu nie je žiadne menu tohto typu": "There are no menus of this type yet", "Vaše prvé menu začína tu": "Your first menu starts here",
  "Všetky": "All", "Denné": "Daily", "Stále": "Regular", "Otvorené": "Open",
  "Pondelok": "Monday", "Utorok": "Tuesday", "Streda": "Wednesday", "Štvrtok": "Thursday",
  "Piatok": "Friday", "Sobota": "Saturday", "Nedeľa": "Sunday", "– otvorené od": "– opens at",
  "– otvorené do": "– closes at", "z 5 hviezdičiek": "out of 5 stars", "Prihlásiť sa a pridať recenziu": "Sign in to write a review", "Google Maps": "Google Maps",
  ". Google hodnotenia sa načítavajú pri otvorení profilu reštaurácie a neukladáme ich do databázy menufy.": ". Google ratings load when a restaurant profile is opened and are not stored in the Menufy database.", "Heslo je príliš slabé. Použite min. 8 znakov, veľké písmeno a číslo.": "Password is too weak. Use at least 8 characters, an uppercase letter, and a number.", "Nové heslo sa musí líšiť od aktuálneho.": "Your new password must be different from the current one.", "Odkaz na obnovenie hesla už nie je platný. Požiadajte o nový.": "This password reset link is no longer valid. Request a new one.",
  "Príliš veľa pokusov. Skúste to neskôr.": "Too many attempts. Try again later.", "Heslo sa nepodarilo uložiť. Skúste znova.": "Couldn't save the password. Try again.", "Odosielanie overovacích e-mailov je dočasne obmedzené. Skúste to neskôr. Opakované pokusy limit neobnovia.": "Verification emails are temporarily rate limited. Try again later. Repeated attempts won't reset the limit.", "Odkaz sa nepodarilo odoslať. Skúste to znova.": "Couldn't send the link. Try again.",
  "Zadajte e-mailovú adresu.": "Enter an email address.", "Odkaz je neplatný alebo už bol použitý. Ak ste ho už otvorili, e-mail je pravdepodobne overený – skúste sa prihlásiť.": "This link is invalid or has already been used. If you already opened it, your email may be verified; try signing in.", "E-mail sa nepodarilo overiť. Skúste sa prihlásiť alebo si nechajte poslať nový odkaz.": "Couldn't verify your email. Try signing in or request a new link.", "Pre túto akciu sa musíte prihlásiť.": "You need to sign in to continue.",
  "Prihláste sa a pridajte recenziu": "Sign in to write a review", "Tento prehliadač nepodporuje zisťovanie polohy.": "This browser doesn't support location services.", "Povoľte prístup k polohe v nastaveniach prehliadača a skúste znova.": "Allow location access in your browser settings and try again.", "Zisťovanie polohy trvalo príliš dlho. Skontrolujte lokalizačné služby zariadenia a skúste znova.": "Finding your location took too long. Check your device's location services and try again.",
  "Zariadenie neposkytlo polohu. Zapnite lokalizačné služby a povoľte ich pre tento prehliadač alebo aplikáciu.": "Your device didn't provide a location. Turn on location services and allow access for this browser or app.", "Obľúbené reštaurácie": "Favorite restaurants", "Jedlo z reštaurácie": "Food from",
  "Podľa systému": "System preference", "tmavý": "dark", "svetlý": "light",
  "Obiloviny a strukoviny": "Cereals and legumes", "Živočíšne produkty": "Animal products", "Orechy a semienka": "Nuts and seeds", "Zelenina a korenie": "Vegetables and spices", "Prísady": "Additives",
  "Obilniny s lepkom": "Gluten-containing cereals", "Sója": "Soy", "Oxid siričitý": "Sulphur dioxide",
  "Späť na prihlásenie": "Back to sign in", "Odkaz sme poslali znova.": "We sent the link again.", "meno@domena.sk": "name@domain.com",
  "Overujeme prihlásenie…": "Checking sign-in…", "menufy – domov": "menufy – home", "Typ menu": "Menu type",
  "pondelok": "Monday", "utorok": "Tuesday", "streda": "Wednesday", "štvrtok": "Thursday", "piatok": "Friday", "sobota": "Saturday", "nedeľa": "Sunday",
  "Otváracie hodiny neuvedené": "Opening hours not listed", "Dnes zatvorené": "Closed today",
  "Túto e-mailovú adresu nie je možné použiť.": "This email address cannot be used.",
  "Túto e-mailovú adresu už používa iný účet.": "This email address is already used by another account.",
  "Odosielanie overovacích e-mailov je dočasne obmedzené. Skúste to neskôr.": "Verification emails are temporarily rate limited. Try again later.",
  "Prihlásenie vypršalo. Prihláste sa znova.": "Your session expired. Sign in again.",
  "Zmenu sa nepodarilo uložiť. Skúste znova.": "Couldn't save the change. Try again.",
  "Recenziu sa nepodarilo uložiť. Skúste znova.": "Couldn't save your review. Try again.",
  "https://vasarestauracia.sk": "https://yourrestaurant.com",
  "Vyberte fotografiu vo formáte JPG, PNG alebo WebP.": "Choose a JPG, PNG, or WebP photo.",
  "Fotografia musí mať najviac 5 MB a nesmie byť prázdna.": "Photo must be 5 MB or smaller and not empty.",
  "Fotografia je príliš veľká. Limit je 25 miliónov pixelov.": "Photo is too large. The limit is 25 megapixels.",
  "Súbor sa nepodarilo prečítať. Uložte fotografiu do zariadenia a vyberte ju znova.": "Couldn't read the file. Save the photo to your device and choose it again.",
  "Načítanie fotografie bolo prerušené. Vyberte ju znova.": "Loading the photo was interrupted. Choose it again.",
  "Obsah súboru nie je JPG, PNG ani WebP. Exportujte fotografiu do jedného z týchto formátov; samotné premenovanie prípony nestačí.": "The file is not a valid JPG, PNG, or WebP image. Export the photo in one of those formats; renaming the extension is not enough.",
  "Fotografia nemá platné rozmery. Skúste ju znova exportovať ako PNG alebo JPG.": "The photo doesn't have valid dimensions. Try exporting it again as PNG or JPG.",
  "Obrázok sa nepodarilo zobraziť. Súbor môže byť poškodený. Skúste ho znova exportovať ako PNG alebo JPG.": "Couldn't display the image. The file may be corrupted. Try exporting it again as PNG or JPG.",
  "Prihlásenie vypršalo. Prihláste sa znova a skúste fotografiu uložiť.": "Your session expired. Sign in again and try saving the photo.",
  "Úložisko nepovoľuje tento formát fotografie. Povolené majú byť JPG, PNG a WebP.": "Storage doesn't allow this photo format. JPG, PNG, and WebP should be enabled.",
  "Úložisko odmietlo veľkosť fotografie. Limit je 5 MB; skontrolujte aj limit bucketu restaurant-images v Supabase.": "Storage rejected the photo size. The limit is 5 MB; also check the restaurant-images bucket limit in Supabase.",
  "Úložisko fotografií restaurant-images neexistuje. V Supabase spustite supabase/restaurant_settings.sql a potom supabase/restaurant_delivery.sql.": "The restaurant-images storage bucket doesn't exist. Run supabase/restaurant_settings.sql and then supabase/restaurant_delivery.sql in Supabase.",
  "Úložisko nepovolilo nahratie fotografie pre túto reštauráciu. Skontrolujte pravidlá Storage zo súboru supabase/restaurant_settings.sql a priradenie účtu k reštaurácii.": "Storage didn't allow uploading a photo for this restaurant. Check the Storage policies from supabase/restaurant_settings.sql and the account's restaurant assignment.",
};

export function t(value: string, language: Language): string {
  return language === "en" ? en[value] ?? value : value;
}

export function translateOpenStatus(label: string, language: Language): string {
  if (language !== "en") return label;
  if (label === "Otváracie hodiny neuvedené") return "Opening hours not listed";
  if (label === "Dnes zatvorené") return "Closed today";
  if (label === "Zatvorené") return "Closed";
  if (label === "Otvorené") return "Open";
  const openUntil = label.match(/^Otvorené do (.+)$/);
  if (openUntil) return `Open until ${openUntil[1]}`;
  const opensAt = label.match(/^Zatvorené · otvára o (.+)$/);
  if (opensAt) return `Closed · opens at ${opensAt[1]}`;
  return label;
}

const translatedAttributes = ["aria-label", "alt", "title", "placeholder"] as const;
function transform(node: ReactNode, language: Language): ReactNode {
  if (typeof node === "string") {
    const leading = node.match(/^\s*/)?.[0] ?? "";
    const trailing = node.match(/\s*$/)?.[0] ?? "";
    const core = node.trim();
    if (!core) return node;
    const translated = t(core, language);
    return translated === core ? node : `${leading}${translated}${trailing}`;
  }
  if (Array.isArray(node)) {
    let changed = false;
    const next = node.map((child) => {
      const transformed = transform(child, language);
      if (transformed !== child) changed = true;
      return transformed;
    });
    return changed ? next : node;
  }
  if (!isValidElement<{ children?: ReactNode }>(node)) return node;
  const originalProps = node.props as Record<string, unknown> & { children?: ReactNode };
  if (originalProps.translate === "no") return node;
  const props: Record<string, unknown> = {};
  let changed = false;
  for (const attr of translatedAttributes) {
    const value = originalProps[attr];
    if (typeof value === "string") {
      const translated = t(value, language);
      if (translated !== value) {
        props[attr] = translated;
        changed = true;
      }
    }
  }
  if (originalProps.children !== undefined) {
    const nextChildren = transform(originalProps.children, language);
    if (nextChildren !== originalProps.children) {
      if (node.type === "option" && originalProps.value === undefined && typeof originalProps.children === "string") {
        props.value = originalProps.children;
      }
      props.children = nextChildren;
      changed = true;
    }
  }
  return changed ? cloneElement(node, props) : node;
}

export function Localized({ language, children }: { language: Language; children: ReactNode }) {
  return createElement(Fragment, null, language === "en" ? transform(children, language) : children);
}
