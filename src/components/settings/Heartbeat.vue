<template>
    <form class="my-4" @submit.prevent="save">
        <label for="heartbeat-interval" class="form-label">Interval heartbeat (detik)</label>
        <input id="heartbeat-interval" v-model.number="interval" class="form-control" type="number" min="1" max="2147483" step="1" required />
        <div class="form-text">Terapkan interval ini ke semua monitor dan grup yang ada.</div>
        <button class="btn btn-primary mt-4" type="submit" :disabled="saving">{{ $t("Save") }}</button>
    </form>

    <form class="my-4 border-top pt-4" @submit.prevent="saveAutoGraph">
        <label for="auto-graph-interval" class="form-label">Auto Graph (detik)</label>
        <input id="auto-graph-interval" v-model.number="autoGraphInterval" class="form-control" type="number" min="0" :max="maxAutoGraphInterval" step="1" aria-describedby="auto-graph-help" required />
        <div id="auto-graph-help" class="form-text">Aktifkan kembali simulasi Network Graph pada interval ini. Pengaturan disimpan di browser ini. Isi 0 untuk menonaktifkan.</div>
        <button class="btn btn-primary mt-4" type="submit">{{ $t("Save") }}</button>
    </form>
</template>

<script>
import { AUTO_GRAPH_INTERVAL_KEY, MAX_AUTO_GRAPH_INTERVAL, getAutoGraphInterval } from "../../auto-graph";

export default {
    data() {
        return {
            interval: 60,
            saving: false,
            autoGraphInterval: getAutoGraphInterval(),
            maxAutoGraphInterval: MAX_AUTO_GRAPH_INTERVAL,
        };
    },
    mounted() {
        this.$root.getSocket().emit("getHeartbeatInterval", (res) => {
            if (res.ok && res.interval != null) {
                this.interval = res.interval;
            }
        });
    },
    methods: {
        save() {
            this.saving = true;
            this.$root.getSocket().emit("setHeartbeatInterval", this.interval, (res) => {
                this.saving = false;
                this.$root.toastRes(res);
            });
        },
        saveAutoGraph() {
            try {
                localStorage.setItem(AUTO_GRAPH_INTERVAL_KEY, String(this.autoGraphInterval));
                this.$root.toastRes({ ok: true, msg: "Saved.", msgi18n: true });
            } catch {
                this.$root.toastRes({ ok: false, msg: "Pengaturan Auto Graph tidak dapat disimpan di browser ini." });
            }
        },
    },
};
</script>
