// Conversation avec Iris

=== conversation ===
"Je m'appelle Iris," dit-elle en retirant ses gants. "Et vous, vous êtes...?"

* "Je préfère garder mon nom pour moi."[]
    Elle hoche la tête, amusée. "Mystérieux. J'aime ça."
    -> revelation

* "Enchanté. Je suis {Alex|Alex}."[]
    ~ confiance = confiance + 1
    "Alex," répète-t-elle comme si elle goûtait le mot. "Ça vous va bien."
    -> revelation

=== revelation ===
Iris se penche vers toi, baissant la voix.

"Je vais être directe. Je vous observe depuis des semaines. Vous avez quelque chose... de différent."

{confiance > 0: Elle pose sa main sur la tienne. Sa peau est glacée.|}

* [Retirer ta main / T'écarter]
    Tu recules sur ta chaise. "Vous me faites peur."
    ~ confiance = confiance - 1
    -> fin

* [La questionner]
    "Différent comment ?"
    ~ confiance = confiance + 1
    -> fin

* {confiance >= 1} [Lui faire confiance]
    "Je vous écoute."
    ~ confiance = confiance + 2
    -> fin
