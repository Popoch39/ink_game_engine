// Début de l'histoire

=== start ===
La pluie tambourine sur les vitres du Café des Ombres. Tu t'installes à ta table habituelle quand une silhouette s'approche.

"Cette place est libre ?" demande une voix douce.

Tu lèves les yeux. Une femme en manteau sombre te fixe avec des yeux d'un bleu étrange.

* [L'inviter à s'asseoir]
    "Je vous en prie."
    ~ confiance = confiance + 1
    Elle sourit et prend place face à toi. (confiance: {confiance})
    -> conversation

* [Hésiter visiblement]
    Tu regardes les autres tables vides, perplexe.
    "Il y a pourtant d'autres places..."
    Elle s'assoit quand même. "Mais aucune près de vous."
    -> conversation

* [Rester silencieux]
    Tu hausses les épaules sans répondre.
    Elle s'installe, nullement découragée.
    ~ confiance = confiance - 1
    -> conversation
