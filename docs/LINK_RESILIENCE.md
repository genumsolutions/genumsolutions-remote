# Link resilience

## The reset nobody told the phone about (2026-12-13)

Owner report: *"the reset car is not acknowledged by the app, but the car
restarts."* Root cause on the phone side: a brownout reset tears the car's TCP
stack down **without sending a close**, so no `onclose` ever fires. The app kept
`wifiConnected` true over a dead socket, and every control press vanished.

The 8 s silence rule (`src/components/tools/carSilence.ts`) already noticed a
car that stops sending STATE, but it only disabled the deck and showed a banner.
It now also recovers the link:

1. The silence tick sees no STATE frame for `CAR_SILENT_MS` (8 s).
2. ONE `GET http://<current-car-host>:80/status` probe decides the truth.
   A parked WebSocket (the car's own Bluetooth/heap parking) still answers HTTP,
   so it is NOT a drop: the silence clock is re-armed and nothing is shown.
3. Only when `/status` also fails does the app close the socket, clear the
   verified link, and raise the existing Reconnect dialog (method: Wi-Fi). The
   drop is written to `app_logs` as `Wi-Fi link lost (car stopped answering)`.

One dialog per link session (`silenceDropRef`). Reconnect then runs the normal
Wi-Fi connect route, which already sweeps the phone's subnet when the remembered
address is stale — so a car that moved to another router is found after the same
tap.

## Connect did nothing on the home router (2026-12-13)

Owner report: *"nothing happens and the connect button is disabled too"* while
the phone and car were both on the home router. Two causes:

1. `connectWifi` refused to act at all when `resolveDial()` returned null
   ("The car has not reported an address yet"), so no search ever ran. Connect
   now always runs, and the address step is the hub's job.
2. The stored address was still the car-hotspot constant
   (`ws://192.168.245.1:81`). From the home router that address can never
   answer, so the dial burned its whole timeout before any search began.
   `handleWifiConnect` now sees that combination (AP constant + a phone that is
   not on a car-hotspot subnet) and runs `findCarForUser()` FIRST.

The busy state greys the button, so a shorter path to the answer also removes
the "button is disabled" look.

## The reconnect card says what dropped (2026-12-13)

Owner: *"the reconnecting screen should show the proper data about which method
and networks to connect and then only confirm, not just show the same reconnect
message for every connection break or off."*

`linkPrompt.ts` now takes `network` and `address` and quotes them on the card
only when the car reported them: `Last link: network nijandangal_2.4,
address 192.168.1.47.` A reset and a plain drop keep separate sentences, and a
car that never reported a network produces no `Last link:` claim at all.
