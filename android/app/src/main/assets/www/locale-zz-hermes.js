'use strict';
// PhoneBox interface translations for the Hermes status widget. Other languages fall back to English until translated.
// Loads after locale-zz-night.js and uses its deep merge (check-release.py parses the literal below).
window.PhoneBoxLocaleData = Object.assign(pbNightMerge(window.PhoneBoxLocaleData || {}, {
  "en": {
    "strings": {
      "w.hermes.title": "Hermes",
      "w.hermes.state.running": "Gateway running",
      "w.hermes.state.unknown": "Gateway state unknown",
      "w.hermes.agents": "Running agents",
      "w.hermes.lastRequest": "Last request",
      "w.hermes.noRequests": "none yet",
      "w.hermes.checked": "Checked",
      "w.hermes.busy": "Working",
      "w.hermes.noticeDown": "Hermes gateway is down",
      "w.hermes.noticeUp": "Hermes gateway is back up",
      "w.hermes.sessionsTitle": "Hermes sessions",
      "w.hermes.activeModel": "Active model",
      "w.hermes.noSessions": "no sessions yet",
      "w.hermes.tokensToday": "Tokens today (approx.)",
      "w.hermes.tokensYesterday": "Tokens yesterday (approx.)",
      "w.hermes.noKey": "No Hermes key on this computer",
      "w.hermes.unauthorized": "Hermes rejected the key",
      "w.hermes.unreachable": "Hermes gateway is not reachable"
    }
  },
  "tr": {
    "strings": {
      "w.hermes.title": "Hermes",
      "w.hermes.state.running": "Ağ geçidi çalışıyor",
      "w.hermes.state.unknown": "Ağ geçidi durumu bilinmiyor",
      "w.hermes.agents": "Çalışan ajanlar",
      "w.hermes.lastRequest": "Son istek",
      "w.hermes.noRequests": "henüz yok",
      "w.hermes.checked": "Denetlendi",
      "w.hermes.busy": "Çalışıyor",
      "w.hermes.noticeDown": "Hermes ağ geçidi çalışmıyor",
      "w.hermes.noticeUp": "Hermes ağ geçidi yeniden çalışıyor",
      "w.hermes.sessionsTitle": "Hermes oturumları",
      "w.hermes.activeModel": "Etkin model",
      "w.hermes.noSessions": "henüz oturum yok",
      "w.hermes.tokensToday": "Bugün token (yaklaşık)",
      "w.hermes.tokensYesterday": "Dün token (yaklaşık)",
      "w.hermes.noKey": "Bu bilgisayarda Hermes anahtarı yok",
      "w.hermes.unauthorized": "Hermes anahtarı reddetti",
      "w.hermes.unreachable": "Hermes ağ geçidine ulaşılamıyor"
    },
    "catalog": {
      "Hermes status": "Hermes durumu",
      "The local Hermes gateway: its state, running agents and time since the last request. Read-only; no message text.": "Yerel Hermes ağ geçidi: durumu, çalışan ajanlar ve son istekten bu yana geçen süre. Yalnızca okunur; mesaj metni yok.",
      "Hermes sessions": "Hermes oturumları",
      "The newest Hermes sessions (model, source, start time) and the active model. Metadata only; no message text.": "Son Hermes oturumları (model, kaynak, başlangıç zamanı) ve etkin model. Yalnız üst veri; mesaj metni yok."
    }
  },
  "de": {
    "strings": {
      "w.hermes.title": "Hermes",
      "w.hermes.state.running": "Gateway läuft",
      "w.hermes.state.unknown": "Gateway-Status unbekannt",
      "w.hermes.agents": "Laufende Agenten",
      "w.hermes.lastRequest": "Letzte Anfrage",
      "w.hermes.noRequests": "noch keine",
      "w.hermes.checked": "Geprüft",
      "w.hermes.busy": "Arbeitet",
      "w.hermes.noticeDown": "Hermes-Gateway ist ausgefallen",
      "w.hermes.noticeUp": "Hermes-Gateway läuft wieder",
      "w.hermes.sessionsTitle": "Hermes-Sitzungen",
      "w.hermes.activeModel": "Aktives Modell",
      "w.hermes.noSessions": "noch keine Sitzungen",
      "w.hermes.tokensToday": "Tokens heute (ca.)",
      "w.hermes.tokensYesterday": "Tokens gestern (ca.)",
      "w.hermes.noKey": "Kein Hermes-Schlüssel auf diesem Computer",
      "w.hermes.unauthorized": "Hermes hat den Schlüssel abgelehnt",
      "w.hermes.unreachable": "Das Hermes-Gateway ist nicht erreichbar"
    },
    "catalog": {
      "Hermes status": "Hermes-Status",
      "The local Hermes gateway: its state, running agents and time since the last request. Read-only; no message text.": "Das lokale Hermes-Gateway: sein Status, laufende Agenten und die Zeit seit der letzten Anfrage. Nur lesen; kein Nachrichtentext.",
      "Hermes sessions": "Hermes-Sitzungen",
      "The newest Hermes sessions (model, source, start time) and the active model. Metadata only; no message text.": "Die neuesten Hermes-Sitzungen (Modell, Quelle, Startzeit) und das aktive Modell. Nur Metadaten, kein Nachrichtentext."
    }
  },
  "fr": {
    "strings": {
      "w.hermes.title": "Hermes",
      "w.hermes.state.running": "Passerelle active",
      "w.hermes.state.unknown": "État de la passerelle inconnu",
      "w.hermes.agents": "Agents en cours",
      "w.hermes.lastRequest": "Dernière requête",
      "w.hermes.noRequests": "aucune encore",
      "w.hermes.checked": "Vérifié",
      "w.hermes.busy": "En cours",
      "w.hermes.noticeDown": "La passerelle Hermes est arrêtée",
      "w.hermes.noticeUp": "La passerelle Hermes est de nouveau active",
      "w.hermes.sessionsTitle": "Sessions Hermes",
      "w.hermes.activeModel": "Modèle actif",
      "w.hermes.noSessions": "aucune session encore",
      "w.hermes.tokensToday": "Tokens aujourd'hui (env.)",
      "w.hermes.tokensYesterday": "Tokens hier (env.)",
      "w.hermes.noKey": "Aucune clé Hermes sur cet ordinateur",
      "w.hermes.unauthorized": "Hermes a rejeté la clé",
      "w.hermes.unreachable": "La passerelle Hermes est injoignable"
    },
    "catalog": {
      "Hermes status": "État Hermes",
      "The local Hermes gateway: its state, running agents and time since the last request. Read-only; no message text.": "La passerelle Hermes locale : son état, les agents en cours et le temps écoulé depuis la dernière requête. Lecture seule ; aucun texte de message.",
      "Hermes sessions": "Sessions Hermes",
      "The newest Hermes sessions (model, source, start time) and the active model. Metadata only; no message text.": "Les dernières sessions Hermes (modèle, source, heure de début) et le modèle actif. Métadonnées seulement ; aucun texte de message."
    }
  },
  "es": {
    "strings": {
      "w.hermes.title": "Hermes",
      "w.hermes.state.running": "Pasarela en marcha",
      "w.hermes.state.unknown": "Estado de la pasarela desconocido",
      "w.hermes.agents": "Agentes en ejecución",
      "w.hermes.lastRequest": "Última solicitud",
      "w.hermes.noRequests": "ninguna todavía",
      "w.hermes.checked": "Comprobado",
      "w.hermes.busy": "Trabajando",
      "w.hermes.noticeDown": "La pasarela de Hermes está caída",
      "w.hermes.noticeUp": "La pasarela de Hermes vuelve a estar activa",
      "w.hermes.sessionsTitle": "Sesiones de Hermes",
      "w.hermes.activeModel": "Modelo activo",
      "w.hermes.noSessions": "ninguna sesión todavía",
      "w.hermes.tokensToday": "Tokens hoy (aprox.)",
      "w.hermes.tokensYesterday": "Tokens ayer (aprox.)",
      "w.hermes.noKey": "No hay clave de Hermes en este equipo",
      "w.hermes.unauthorized": "Hermes rechazó la clave",
      "w.hermes.unreachable": "No se puede acceder a la pasarela de Hermes"
    },
    "catalog": {
      "Hermes status": "Estado de Hermes",
      "The local Hermes gateway: its state, running agents and time since the last request. Read-only; no message text.": "La pasarela local de Hermes: su estado, los agentes en ejecución y el tiempo desde la última solicitud. Solo lectura; sin texto de mensajes.",
      "Hermes sessions": "Sesiones de Hermes",
      "The newest Hermes sessions (model, source, start time) and the active model. Metadata only; no message text.": "Las sesiones de Hermes más recientes (modelo, origen, hora de inicio) y el modelo activo. Solo metadatos; sin texto de mensajes."
    }
  },
  "it": {
    "strings": {
      "w.hermes.title": "Hermes",
      "w.hermes.state.running": "Gateway in esecuzione",
      "w.hermes.state.unknown": "Stato del gateway sconosciuto",
      "w.hermes.agents": "Agenti in esecuzione",
      "w.hermes.lastRequest": "Ultima richiesta",
      "w.hermes.noRequests": "nessuna ancora",
      "w.hermes.checked": "Controllato",
      "w.hermes.busy": "In lavoro",
      "w.hermes.noticeDown": "Il gateway Hermes è giù",
      "w.hermes.noticeUp": "Il gateway Hermes è di nuovo attivo",
      "w.hermes.sessionsTitle": "Sessioni Hermes",
      "w.hermes.activeModel": "Modello attivo",
      "w.hermes.noSessions": "nessuna sessione ancora",
      "w.hermes.tokensToday": "Token oggi (ca.)",
      "w.hermes.tokensYesterday": "Token ieri (ca.)",
      "w.hermes.noKey": "Nessuna chiave Hermes su questo computer",
      "w.hermes.unauthorized": "Hermes ha rifiutato la chiave",
      "w.hermes.unreachable": "Il gateway Hermes non è raggiungibile"
    },
    "catalog": {
      "Hermes status": "Stato di Hermes",
      "The local Hermes gateway: its state, running agents and time since the last request. Read-only; no message text.": "Il gateway Hermes locale: stato, agenti in esecuzione e tempo dall'ultima richiesta. Sola lettura; nessun testo dei messaggi.",
      "Hermes sessions": "Sessioni Hermes",
      "The newest Hermes sessions (model, source, start time) and the active model. Metadata only; no message text.": "Le sessioni Hermes più recenti (modello, origine, ora di inizio) e il modello attivo. Solo metadati; nessun testo dei messaggi."
    }
  },
  "pt": {
    "strings": {
      "w.hermes.title": "Hermes",
      "w.hermes.state.running": "Gateway em execução",
      "w.hermes.state.unknown": "Estado do gateway desconhecido",
      "w.hermes.agents": "Agentes em execução",
      "w.hermes.lastRequest": "Último pedido",
      "w.hermes.noRequests": "nenhum ainda",
      "w.hermes.checked": "Verificado",
      "w.hermes.busy": "A trabalhar",
      "w.hermes.noticeDown": "O gateway Hermes está parado",
      "w.hermes.noticeUp": "O gateway Hermes voltou",
      "w.hermes.sessionsTitle": "Sessões Hermes",
      "w.hermes.activeModel": "Modelo ativo",
      "w.hermes.noSessions": "nenhuma sessão ainda",
      "w.hermes.tokensToday": "Tokens hoje (aprox.)",
      "w.hermes.tokensYesterday": "Tokens ontem (aprox.)",
      "w.hermes.noKey": "Não há chave do Hermes neste computador",
      "w.hermes.unauthorized": "O Hermes rejeitou a chave",
      "w.hermes.unreachable": "Não é possível contactar o gateway do Hermes"
    },
    "catalog": {
      "Hermes status": "Estado do Hermes",
      "The local Hermes gateway: its state, running agents and time since the last request. Read-only; no message text.": "O gateway local do Hermes: o estado, os agentes em execução e o tempo desde o último pedido. Só leitura; sem texto de mensagens.",
      "Hermes sessions": "Sessões Hermes",
      "The newest Hermes sessions (model, source, start time) and the active model. Metadata only; no message text.": "As sessões Hermes mais recentes (modelo, origem, hora de início) e o modelo ativo. Apenas metadados; sem texto de mensagens."
    }
  },
  "pt-BR": {
    "strings": {
      "w.hermes.title": "Hermes",
      "w.hermes.state.running": "Gateway em execução",
      "w.hermes.state.unknown": "Estado do gateway desconhecido",
      "w.hermes.agents": "Agentes em execução",
      "w.hermes.lastRequest": "Última requisição",
      "w.hermes.noRequests": "nenhuma ainda",
      "w.hermes.checked": "Verificado",
      "w.hermes.busy": "Trabalhando",
      "w.hermes.noticeDown": "O gateway do Hermes está parado",
      "w.hermes.noticeUp": "O gateway do Hermes voltou",
      "w.hermes.sessionsTitle": "Sessões do Hermes",
      "w.hermes.activeModel": "Modelo ativo",
      "w.hermes.noSessions": "nenhuma sessão ainda",
      "w.hermes.tokensToday": "Tokens hoje (aprox.)",
      "w.hermes.tokensYesterday": "Tokens ontem (aprox.)",
      "w.hermes.noKey": "Não há chave do Hermes neste computador",
      "w.hermes.unauthorized": "O Hermes rejeitou a chave",
      "w.hermes.unreachable": "Não foi possível acessar o gateway do Hermes"
    },
    "catalog": {
      "Hermes status": "Status do Hermes",
      "The local Hermes gateway: its state, running agents and time since the last request. Read-only; no message text.": "O gateway local do Hermes: o status, os agentes em execução e o tempo desde a última requisição. Somente leitura; sem texto de mensagens.",
      "Hermes sessions": "Sessões do Hermes",
      "The newest Hermes sessions (model, source, start time) and the active model. Metadata only; no message text.": "As sessões do Hermes mais recentes (modelo, origem, horário de início) e o modelo ativo. Só metadados; sem texto de mensagens."
    }
  },
  "ro": {
    "strings": {
      "w.hermes.title": "Hermes",
      "w.hermes.state.running": "Gateway în funcțiune",
      "w.hermes.state.unknown": "Starea gateway-ului necunoscută",
      "w.hermes.agents": "Agenți în funcțiune",
      "w.hermes.lastRequest": "Ultima cerere",
      "w.hermes.noRequests": "niciuna încă",
      "w.hermes.checked": "Verificat",
      "w.hermes.busy": "Lucrează",
      "w.hermes.noticeDown": "Gateway-ul Hermes este oprit",
      "w.hermes.noticeUp": "Gateway-ul Hermes a revenit",
      "w.hermes.sessionsTitle": "Sesiuni Hermes",
      "w.hermes.activeModel": "Model activ",
      "w.hermes.noSessions": "nicio sesiune încă",
      "w.hermes.tokensToday": "Tokeni azi (aprox.)",
      "w.hermes.tokensYesterday": "Tokeni ieri (aprox.)",
      "w.hermes.noKey": "Nu există cheie Hermes pe acest calculator",
      "w.hermes.unauthorized": "Hermes a respins cheia",
      "w.hermes.unreachable": "Gateway-ul Hermes nu poate fi contactat"
    },
    "catalog": {
      "Hermes status": "Starea Hermes",
      "The local Hermes gateway: its state, running agents and time since the last request. Read-only; no message text.": "Gateway-ul local Hermes: starea, agenții în funcțiune și timpul de la ultima cerere. Doar citire; fără text de mesaje.",
      "Hermes sessions": "Sesiuni Hermes",
      "The newest Hermes sessions (model, source, start time) and the active model. Metadata only; no message text.": "Cele mai noi sesiuni Hermes (model, sursă, ora de start) și modelul activ. Doar metadate; fără text de mesaje."
    }
  },
  "nl": {
    "strings": {
      "w.hermes.title": "Hermes",
      "w.hermes.state.running": "Gateway actief",
      "w.hermes.state.unknown": "Status van gateway onbekend",
      "w.hermes.agents": "Actieve agents",
      "w.hermes.lastRequest": "Laatste verzoek",
      "w.hermes.noRequests": "nog geen",
      "w.hermes.checked": "Gecontroleerd",
      "w.hermes.busy": "Bezig",
      "w.hermes.noticeDown": "Hermes-gateway is uitgevallen",
      "w.hermes.noticeUp": "Hermes-gateway is weer actief",
      "w.hermes.sessionsTitle": "Hermes-sessies",
      "w.hermes.activeModel": "Actief model",
      "w.hermes.noSessions": "nog geen sessies",
      "w.hermes.tokensToday": "Tokens vandaag (ca.)",
      "w.hermes.tokensYesterday": "Tokens gisteren (ca.)",
      "w.hermes.noKey": "Geen Hermes-sleutel op deze computer",
      "w.hermes.unauthorized": "Hermes heeft de sleutel geweigerd",
      "w.hermes.unreachable": "De Hermes-gateway is niet bereikbaar"
    },
    "catalog": {
      "Hermes status": "Hermes-status",
      "The local Hermes gateway: its state, running agents and time since the last request. Read-only; no message text.": "De lokale Hermes-gateway: de status, actieve agents en de tijd sinds het laatste verzoek. Alleen-lezen; geen berichttekst.",
      "Hermes sessions": "Hermes-sessies",
      "The newest Hermes sessions (model, source, start time) and the active model. Metadata only; no message text.": "De nieuwste Hermes-sessies (model, bron, starttijd) en het actieve model. Alleen metadata; geen berichttekst."
    }
  },
  "pl": {
    "strings": {
      "w.hermes.title": "Hermes",
      "w.hermes.state.running": "Brama działa",
      "w.hermes.state.unknown": "Stan bramy nieznany",
      "w.hermes.agents": "Działające agenty",
      "w.hermes.lastRequest": "Ostatnie żądanie",
      "w.hermes.noRequests": "jeszcze brak",
      "w.hermes.checked": "Sprawdzono",
      "w.hermes.busy": "Pracuje",
      "w.hermes.noticeDown": "Brama Hermes nie działa",
      "w.hermes.noticeUp": "Brama Hermes znów działa",
      "w.hermes.sessionsTitle": "Sesje Hermes",
      "w.hermes.activeModel": "Aktywny model",
      "w.hermes.noSessions": "jeszcze brak sesji",
      "w.hermes.tokensToday": "Tokeny dziś (przybl.)",
      "w.hermes.tokensYesterday": "Tokeny wczoraj (przybl.)",
      "w.hermes.noKey": "Brak klucza Hermes na tym komputerze",
      "w.hermes.unauthorized": "Hermes odrzucił klucz",
      "w.hermes.unreachable": "Brama Hermes jest nieosiągalna"
    },
    "catalog": {
      "Hermes status": "Stan Hermes",
      "The local Hermes gateway: its state, running agents and time since the last request. Read-only; no message text.": "Lokalna brama Hermes: jej stan, działające agenty i czas od ostatniego żądania. Tylko odczyt; bez treści wiadomości.",
      "Hermes sessions": "Sesje Hermes",
      "The newest Hermes sessions (model, source, start time) and the active model. Metadata only; no message text.": "Najnowsze sesje Hermes (model, źródło, godzina startu) i aktywny model. Tylko metadane; bez treści wiadomości."
    }
  },
  "ru": {
    "strings": {
      "w.hermes.title": "Hermes",
      "w.hermes.state.running": "Шлюз работает",
      "w.hermes.state.unknown": "Состояние шлюза неизвестно",
      "w.hermes.agents": "Работающие агенты",
      "w.hermes.lastRequest": "Последний запрос",
      "w.hermes.noRequests": "пока нет",
      "w.hermes.checked": "Проверено",
      "w.hermes.busy": "Работает",
      "w.hermes.noticeDown": "Шлюз Hermes недоступен",
      "w.hermes.noticeUp": "Шлюз Hermes снова работает",
      "w.hermes.sessionsTitle": "Сеансы Hermes",
      "w.hermes.activeModel": "Активная модель",
      "w.hermes.noSessions": "пока нет сеансов",
      "w.hermes.tokensToday": "Токены сегодня (примерно)",
      "w.hermes.tokensYesterday": "Токены вчера (примерно)",
      "w.hermes.noKey": "На этом компьютере нет ключа Hermes",
      "w.hermes.unauthorized": "Hermes отклонил ключ",
      "w.hermes.unreachable": "Шлюз Hermes недоступен"
    },
    "catalog": {
      "Hermes status": "Статус Hermes",
      "The local Hermes gateway: its state, running agents and time since the last request. Read-only; no message text.": "Локальный шлюз Hermes: его состояние, работающие агенты и время с последнего запроса. Только чтение; текст сообщений не показывается.",
      "Hermes sessions": "Сеансы Hermes",
      "The newest Hermes sessions (model, source, start time) and the active model. Metadata only; no message text.": "Последние сеансы Hermes (модель, источник, время начала) и активная модель. Только метаданные, без текста сообщений."
    }
  },
  "el": {
    "strings": {
      "w.hermes.title": "Hermes",
      "w.hermes.state.running": "Η πύλη λειτουργεί",
      "w.hermes.state.unknown": "Άγνωστη κατάσταση πύλης",
      "w.hermes.agents": "Ενεργοί πράκτορες",
      "w.hermes.lastRequest": "Τελευταίο αίτημα",
      "w.hermes.noRequests": "κανένα ακόμα",
      "w.hermes.checked": "Ελέγχθηκε",
      "w.hermes.busy": "Εργάζεται",
      "w.hermes.noticeDown": "Η πύλη Hermes είναι εκτός λειτουργίας",
      "w.hermes.noticeUp": "Η πύλη Hermes λειτουργεί ξανά",
      "w.hermes.sessionsTitle": "Συνεδρίες Hermes",
      "w.hermes.activeModel": "Ενεργό μοντέλο",
      "w.hermes.noSessions": "καμία συνεδρία ακόμα",
      "w.hermes.tokensToday": "Tokens σήμερα (περίπου)",
      "w.hermes.tokensYesterday": "Tokens χθες (περίπου)",
      "w.hermes.noKey": "Δεν υπάρχει κλειδί Hermes σε αυτόν τον υπολογιστή",
      "w.hermes.unauthorized": "Το Hermes απέρριψε το κλειδί",
      "w.hermes.unreachable": "Η πύλη Hermes δεν είναι προσβάσιμη"
    },
    "catalog": {
      "Hermes status": "Κατάσταση Hermes",
      "The local Hermes gateway: its state, running agents and time since the last request. Read-only; no message text.": "Η τοπική πύλη Hermes: η κατάστασή της, οι ενεργοί πράκτορες και ο χρόνος από το τελευταίο αίτημα. Μόνο ανάγνωση· χωρίς κείμενο μηνυμάτων.",
      "Hermes sessions": "Συνεδρίες Hermes",
      "The newest Hermes sessions (model, source, start time) and the active model. Metadata only; no message text.": "Οι πιο πρόσφατες συνεδρίες Hermes (μοντέλο, προέλευση, ώρα έναρξης) και το ενεργό μοντέλο. Μόνο μεταδεδομένα, χωρίς κείμενο μηνυμάτων."
    }
  },
  "vi": {
    "strings": {
      "w.hermes.title": "Hermes",
      "w.hermes.state.running": "Cổng đang chạy",
      "w.hermes.state.unknown": "Không rõ trạng thái cổng",
      "w.hermes.agents": "Tác nhân đang chạy",
      "w.hermes.lastRequest": "Yêu cầu gần nhất",
      "w.hermes.noRequests": "chưa có",
      "w.hermes.checked": "Đã kiểm tra",
      "w.hermes.busy": "Đang làm việc",
      "w.hermes.noticeDown": "Cổng Hermes đang ngừng",
      "w.hermes.noticeUp": "Cổng Hermes đã hoạt động lại",
      "w.hermes.sessionsTitle": "Phiên Hermes",
      "w.hermes.activeModel": "Mô hình đang dùng",
      "w.hermes.noSessions": "chưa có phiên",
      "w.hermes.tokensToday": "Token hôm nay (ước tính)",
      "w.hermes.tokensYesterday": "Token hôm qua (ước tính)",
      "w.hermes.noKey": "Máy tính này chưa có khóa Hermes",
      "w.hermes.unauthorized": "Hermes đã từ chối khóa",
      "w.hermes.unreachable": "Không kết nối được tới cổng Hermes"
    },
    "catalog": {
      "Hermes status": "Trạng thái Hermes",
      "The local Hermes gateway: its state, running agents and time since the last request. Read-only; no message text.": "Cổng Hermes cục bộ: trạng thái, số tác nhân đang chạy và thời gian kể từ yêu cầu gần nhất. Chỉ đọc; không có nội dung tin nhắn.",
      "Hermes sessions": "Phiên Hermes",
      "The newest Hermes sessions (model, source, start time) and the active model. Metadata only; no message text.": "Các phiên Hermes gần nhất (mô hình, nguồn, giờ bắt đầu) và mô hình đang dùng. Chỉ siêu dữ liệu; không có nội dung tin nhắn."
    }
  },
  "zh": {
    "strings": {
      "w.hermes.title": "Hermes",
      "w.hermes.state.running": "网关运行中",
      "w.hermes.state.unknown": "网关状态未知",
      "w.hermes.agents": "运行中的代理",
      "w.hermes.lastRequest": "上次请求",
      "w.hermes.noRequests": "暂无",
      "w.hermes.checked": "检查于",
      "w.hermes.busy": "工作中",
      "w.hermes.noticeDown": "Hermes 网关已停止",
      "w.hermes.noticeUp": "Hermes 网关已恢复",
      "w.hermes.sessionsTitle": "Hermes 会话",
      "w.hermes.activeModel": "当前模型",
      "w.hermes.noSessions": "暂无会话",
      "w.hermes.tokensToday": "今日 token（约）",
      "w.hermes.tokensYesterday": "昨日 token（约）",
      "w.hermes.noKey": "此电脑没有 Hermes 密钥",
      "w.hermes.unauthorized": "Hermes 拒绝了密钥",
      "w.hermes.unreachable": "无法连接 Hermes 网关"
    },
    "catalog": {
      "Hermes status": "Hermes 状态",
      "The local Hermes gateway: its state, running agents and time since the last request. Read-only; no message text.": "本地 Hermes 网关：其状态、运行中的代理，以及距离上次请求的时间。只读；不显示消息内容。",
      "Hermes sessions": "Hermes 会话",
      "The newest Hermes sessions (model, source, start time) and the active model. Metadata only; no message text.": "最近的 Hermes 会话（模型、来源、开始时间）和当前模型。仅元数据，不含消息内容。"
    }
  },
  "ja": {
    "strings": {
      "w.hermes.title": "Hermes",
      "w.hermes.state.running": "ゲートウェイ稼働中",
      "w.hermes.state.unknown": "ゲートウェイの状態不明",
      "w.hermes.agents": "実行中のエージェント",
      "w.hermes.lastRequest": "最後のリクエスト",
      "w.hermes.noRequests": "まだありません",
      "w.hermes.checked": "確認時刻",
      "w.hermes.busy": "作業中",
      "w.hermes.noticeDown": "Hermesゲートウェイが停止しました",
      "w.hermes.noticeUp": "Hermesゲートウェイが復帰しました",
      "w.hermes.sessionsTitle": "Hermesセッション",
      "w.hermes.activeModel": "使用中のモデル",
      "w.hermes.noSessions": "セッションはまだありません",
      "w.hermes.tokensToday": "今日のトークン（概算）",
      "w.hermes.tokensYesterday": "昨日のトークン（概算）",
      "w.hermes.noKey": "このPCにHermesのキーがありません",
      "w.hermes.unauthorized": "Hermesがキーを拒否しました",
      "w.hermes.unreachable": "Hermesゲートウェイに接続できません"
    },
    "catalog": {
      "Hermes status": "Hermesの状態",
      "The local Hermes gateway: its state, running agents and time since the last request. Read-only; no message text.": "ローカルのHermesゲートウェイ：状態、実行中のエージェント、最後のリクエストからの経過時間。読み取り専用で、メッセージ本文は表示しません。",
      "Hermes sessions": "Hermesセッション",
      "The newest Hermes sessions (model, source, start time) and the active model. Metadata only; no message text.": "最近の Hermes セッション（モデル、ソース、開始時刻）と使用中のモデル。メタデータのみで、メッセージ本文は含みません。"
    }
  },
  "ko": {
    "strings": {
      "w.hermes.title": "Hermes",
      "w.hermes.state.running": "게이트웨이 실행 중",
      "w.hermes.state.unknown": "게이트웨이 상태 알 수 없음",
      "w.hermes.agents": "실행 중인 에이전트",
      "w.hermes.lastRequest": "마지막 요청",
      "w.hermes.noRequests": "아직 없음",
      "w.hermes.checked": "확인 시각",
      "w.hermes.busy": "작업 중",
      "w.hermes.noticeDown": "Hermes 게이트웨이가 중지됨",
      "w.hermes.noticeUp": "Hermes 게이트웨이가 다시 실행됨",
      "w.hermes.sessionsTitle": "Hermes 세션",
      "w.hermes.activeModel": "활성 모델",
      "w.hermes.noSessions": "아직 세션 없음",
      "w.hermes.tokensToday": "오늘 토큰(약)",
      "w.hermes.tokensYesterday": "어제 토큰(약)",
      "w.hermes.noKey": "이 컴퓨터에 Hermes 키가 없습니다",
      "w.hermes.unauthorized": "Hermes가 키를 거부했습니다",
      "w.hermes.unreachable": "Hermes 게이트웨이에 연결할 수 없습니다"
    },
    "catalog": {
      "Hermes status": "Hermes 상태",
      "The local Hermes gateway: its state, running agents and time since the last request. Read-only; no message text.": "로컬 Hermes 게이트웨이: 상태, 실행 중인 에이전트, 마지막 요청 이후 경과 시간. 읽기 전용이며 메시지 내용은 표시하지 않습니다.",
      "Hermes sessions": "Hermes 세션",
      "The newest Hermes sessions (model, source, start time) and the active model. Metadata only; no message text.": "최근 Hermes 세션(모델, 출처, 시작 시간)과 활성 모델. 메타데이터만 표시하며 메시지 내용은 없습니다."
    }
  },
  "id": {
    "strings": {
      "w.hermes.title": "Hermes",
      "w.hermes.state.running": "Gateway berjalan",
      "w.hermes.state.unknown": "Status gateway tidak diketahui",
      "w.hermes.agents": "Agen yang berjalan",
      "w.hermes.lastRequest": "Permintaan terakhir",
      "w.hermes.noRequests": "belum ada",
      "w.hermes.checked": "Diperiksa",
      "w.hermes.busy": "Sedang bekerja",
      "w.hermes.noticeDown": "Gateway Hermes mati",
      "w.hermes.noticeUp": "Gateway Hermes aktif kembali",
      "w.hermes.sessionsTitle": "Sesi Hermes",
      "w.hermes.activeModel": "Model aktif",
      "w.hermes.noSessions": "belum ada sesi",
      "w.hermes.tokensToday": "Token hari ini (perkiraan)",
      "w.hermes.tokensYesterday": "Token kemarin (perkiraan)",
      "w.hermes.noKey": "Tidak ada kunci Hermes di komputer ini",
      "w.hermes.unauthorized": "Hermes menolak kunci",
      "w.hermes.unreachable": "Gateway Hermes tidak dapat dijangkau"
    },
    "catalog": {
      "Hermes status": "Status Hermes",
      "The local Hermes gateway: its state, running agents and time since the last request. Read-only; no message text.": "Gateway Hermes lokal: statusnya, agen yang berjalan, dan waktu sejak permintaan terakhir. Hanya baca; tanpa isi pesan.",
      "Hermes sessions": "Sesi Hermes",
      "The newest Hermes sessions (model, source, start time) and the active model. Metadata only; no message text.": "Sesi Hermes terbaru (model, sumber, waktu mulai) dan model aktif. Hanya metadata; tanpa teks pesan."
    }
  },
  "th": {
    "strings": {
      "w.hermes.title": "Hermes",
      "w.hermes.state.running": "เกตเวย์ทำงานอยู่",
      "w.hermes.state.unknown": "ไม่ทราบสถานะเกตเวย์",
      "w.hermes.agents": "เอเจนต์ที่กำลังทำงาน",
      "w.hermes.lastRequest": "คำขอล่าสุด",
      "w.hermes.noRequests": "ยังไม่มี",
      "w.hermes.checked": "ตรวจเมื่อ",
      "w.hermes.busy": "กำลังทำงาน",
      "w.hermes.noticeDown": "เกตเวย์ Hermes หยุดทำงาน",
      "w.hermes.noticeUp": "เกตเวย์ Hermes กลับมาทำงานแล้ว",
      "w.hermes.sessionsTitle": "เซสชัน Hermes",
      "w.hermes.activeModel": "โมเดลที่ใช้งาน",
      "w.hermes.noSessions": "ยังไม่มีเซสชัน",
      "w.hermes.tokensToday": "โทเคนวันนี้ (โดยประมาณ)",
      "w.hermes.tokensYesterday": "โทเคนเมื่อวาน (โดยประมาณ)",
      "w.hermes.noKey": "ไม่มีคีย์ Hermes บนคอมพิวเตอร์นี้",
      "w.hermes.unauthorized": "Hermes ปฏิเสธคีย์",
      "w.hermes.unreachable": "เข้าถึงเกตเวย์ Hermes ไม่ได้"
    },
    "catalog": {
      "Hermes status": "สถานะ Hermes",
      "The local Hermes gateway: its state, running agents and time since the last request. Read-only; no message text.": "เกตเวย์ Hermes ในเครื่อง: สถานะ เอเจนต์ที่กำลังทำงาน และเวลาตั้งแต่คำขอล่าสุด อ่านอย่างเดียว ไม่แสดงเนื้อหาข้อความ",
      "Hermes sessions": "เซสชัน Hermes",
      "The newest Hermes sessions (model, source, start time) and the active model. Metadata only; no message text.": "เซสชัน Hermes ล่าสุด (โมเดล แหล่งที่มา เวลาเริ่ม) และโมเดลที่ใช้งาน เฉพาะข้อมูลกำกับ ไม่มีข้อความ"
    }
  },
  "uk": {
    "strings": {
      "w.hermes.title": "Hermes",
      "w.hermes.state.running": "Шлюз працює",
      "w.hermes.state.unknown": "Стан шлюзу невідомий",
      "w.hermes.agents": "Запущені агенти",
      "w.hermes.lastRequest": "Останній запит",
      "w.hermes.noRequests": "ще немає",
      "w.hermes.checked": "Перевірено",
      "w.hermes.busy": "Працює",
      "w.hermes.noticeDown": "Шлюз Hermes недоступний",
      "w.hermes.noticeUp": "Шлюз Hermes знову працює",
      "w.hermes.sessionsTitle": "Сеанси Hermes",
      "w.hermes.activeModel": "Активна модель",
      "w.hermes.noSessions": "сеансів ще немає",
      "w.hermes.tokensToday": "Токени сьогодні (приблизно)",
      "w.hermes.tokensYesterday": "Токени вчора (приблизно)",
      "w.hermes.noKey": "На цьому комп'ютері немає ключа Hermes",
      "w.hermes.unauthorized": "Hermes відхилив ключ",
      "w.hermes.unreachable": "Шлюз Hermes недоступний"
    },
    "catalog": {
      "Hermes status": "Стан Hermes",
      "The local Hermes gateway: its state, running agents and time since the last request. Read-only; no message text.": "Локальний шлюз Hermes: його стан, запущені агенти та час від останнього запиту. Лише читання; текст повідомлень не показується.",
      "Hermes sessions": "Сеанси Hermes",
      "The newest Hermes sessions (model, source, start time) and the active model. Metadata only; no message text.": "Найновіші сеанси Hermes (модель, джерело, час початку) та активна модель. Лише метадані, без тексту повідомлень."
    }
  },
  "hi": {
    "strings": {
      "w.hermes.title": "Hermes",
      "w.hermes.state.running": "गेटवे चल रहा है",
      "w.hermes.state.unknown": "गेटवे की स्थिति अज्ञात",
      "w.hermes.agents": "चल रहे एजेंट",
      "w.hermes.lastRequest": "अंतिम अनुरोध",
      "w.hermes.noRequests": "अभी तक नहीं",
      "w.hermes.checked": "जाँचा गया",
      "w.hermes.busy": "काम कर रहा है",
      "w.hermes.noticeDown": "Hermes गेटवे बंद है",
      "w.hermes.noticeUp": "Hermes गेटवे फिर चालू है",
      "w.hermes.sessionsTitle": "Hermes सत्र",
      "w.hermes.activeModel": "सक्रिय मॉडल",
      "w.hermes.noSessions": "अभी कोई सत्र नहीं",
      "w.hermes.tokensToday": "आज के टोकन (लगभग)",
      "w.hermes.tokensYesterday": "कल के टोकन (लगभग)",
      "w.hermes.noKey": "इस कंप्यूटर पर Hermes कुंजी नहीं है",
      "w.hermes.unauthorized": "Hermes ने कुंजी अस्वीकार की",
      "w.hermes.unreachable": "Hermes गेटवे तक नहीं पहुँच सकते"
    },
    "catalog": {
      "Hermes status": "Hermes स्थिति",
      "The local Hermes gateway: its state, running agents and time since the last request. Read-only; no message text.": "स्थानीय Hermes गेटवे: उसकी स्थिति, चल रहे एजेंट और आखिरी अनुरोध के बाद का समय। केवल पढ़ने के लिए; संदेश का पाठ नहीं दिखता।",
      "Hermes sessions": "Hermes सत्र",
      "The newest Hermes sessions (model, source, start time) and the active model. Metadata only; no message text.": "नवीनतम Hermes सत्र (मॉडल, स्रोत, शुरुआत का समय) और सक्रिय मॉडल। केवल मेटाडेटा; संदेश का पाठ नहीं।"
    }
  },
  "cs": {
    "strings": {
      "w.hermes.title": "Hermes",
      "w.hermes.state.running": "Brána běží",
      "w.hermes.state.unknown": "Stav brány neznámý",
      "w.hermes.agents": "Běžící agenti",
      "w.hermes.lastRequest": "Poslední požadavek",
      "w.hermes.noRequests": "zatím žádný",
      "w.hermes.checked": "Zkontrolováno",
      "w.hermes.busy": "Pracuje",
      "w.hermes.noticeDown": "Brána Hermes neběží",
      "w.hermes.noticeUp": "Brána Hermes znovu běží",
      "w.hermes.sessionsTitle": "Relace Hermes",
      "w.hermes.activeModel": "Aktivní model",
      "w.hermes.noSessions": "zatím žádné relace",
      "w.hermes.tokensToday": "Tokeny dnes (přibl.)",
      "w.hermes.tokensYesterday": "Tokeny včera (přibl.)",
      "w.hermes.noKey": "Na tomto počítači není klíč Hermes",
      "w.hermes.unauthorized": "Hermes klíč odmítl",
      "w.hermes.unreachable": "Brána Hermes není dostupná"
    },
    "catalog": {
      "Hermes status": "Stav Hermes",
      "The local Hermes gateway: its state, running agents and time since the last request. Read-only; no message text.": "Místní brána Hermes: její stav, běžící agenti a čas od posledního požadavku. Pouze čtení; bez textu zpráv.",
      "Hermes sessions": "Relace Hermes",
      "The newest Hermes sessions (model, source, start time) and the active model. Metadata only; no message text.": "Nejnovější relace Hermes (model, zdroj, čas začátku) a aktivní model. Jen metadata; bez textu zpráv."
    }
  },
  "ar": {
    "strings": {
      "w.hermes.title": "Hermes",
      "w.hermes.state.running": "البوابة تعمل",
      "w.hermes.state.unknown": "حالة البوابة غير معروفة",
      "w.hermes.agents": "الوكلاء النشطون",
      "w.hermes.lastRequest": "آخر طلب",
      "w.hermes.noRequests": "لا يوجد بعد",
      "w.hermes.checked": "تم الفحص",
      "w.hermes.busy": "يعمل",
      "w.hermes.noticeDown": "بوابة Hermes متوقفة",
      "w.hermes.noticeUp": "بوابة Hermes تعمل مجددا",
      "w.hermes.sessionsTitle": "جلسات Hermes",
      "w.hermes.activeModel": "النموذج النشط",
      "w.hermes.noSessions": "لا توجد جلسات بعد",
      "w.hermes.tokensToday": "الرموز اليوم (تقريبا)",
      "w.hermes.tokensYesterday": "الرموز أمس (تقريبا)",
      "w.hermes.noKey": "لا يوجد مفتاح Hermes على هذا الكمبيوتر",
      "w.hermes.unauthorized": "رفض Hermes المفتاح",
      "w.hermes.unreachable": "تعذر الوصول إلى بوابة Hermes"
    },
    "catalog": {
      "Hermes status": "حالة Hermes",
      "The local Hermes gateway: its state, running agents and time since the last request. Read-only; no message text.": "بوابة Hermes المحلية: حالتها والوكلاء النشطون والوقت منذ آخر طلب. للقراءة فقط؛ لا يعرض نص الرسائل.",
      "Hermes sessions": "جلسات Hermes",
      "The newest Hermes sessions (model, source, start time) and the active model. Metadata only; no message text.": "أحدث جلسات Hermes (النموذج والمصدر ووقت البدء) والنموذج النشط. بيانات وصفية فقط؛ دون نص الرسائل."
    }
  },
  "zh-Hant": {
    "strings": {
      "w.hermes.title": "Hermes",
      "w.hermes.state.running": "閘道運行中",
      "w.hermes.state.unknown": "閘道狀態未知",
      "w.hermes.agents": "執行中的代理",
      "w.hermes.lastRequest": "上次請求",
      "w.hermes.noRequests": "尚無",
      "w.hermes.checked": "檢查於",
      "w.hermes.busy": "工作中",
      "w.hermes.noticeDown": "Hermes 閘道已停止",
      "w.hermes.noticeUp": "Hermes 閘道已恢復",
      "w.hermes.sessionsTitle": "Hermes 工作階段",
      "w.hermes.activeModel": "目前模型",
      "w.hermes.noSessions": "尚無工作階段",
      "w.hermes.tokensToday": "今日 token（約）",
      "w.hermes.tokensYesterday": "昨日 token（約）",
      "w.hermes.noKey": "這台電腦沒有 Hermes 金鑰",
      "w.hermes.unauthorized": "Hermes 拒絕了金鑰",
      "w.hermes.unreachable": "無法連線到 Hermes 閘道"
    },
    "catalog": {
      "Hermes status": "Hermes 狀態",
      "The local Hermes gateway: its state, running agents and time since the last request. Read-only; no message text.": "本機 Hermes 閘道：其狀態、執行中的代理，以及距離上次請求的時間。唯讀；不顯示訊息內容。",
      "Hermes sessions": "Hermes 工作階段",
      "The newest Hermes sessions (model, source, start time) and the active model. Metadata only; no message text.": "最近的 Hermes 工作階段（模型、來源、開始時間）和目前模型。僅中繼資料，不含訊息內容。"
    }
  }
}));
