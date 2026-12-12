'use client';
import { useRef, useState } from "react";
import { supabase } from "../lib/supabase";

function ReachOut() {
    const stageRef = useRef(null);
    const slipRef = useRef(null);
    const frontRef = useRef(null);
    const boxRef = useRef(null);
    const foldTopRef = useRef(null);
    const foldBottomRef = useRef(null);
    const animationsRef = useRef([]);
    const [name, setName] = useState("");
    const [type, setType] = useState("Suggestion");
    const [message, setMessage] = useState("");
    const [messageError, setMessageError] = useState(false);
    const [sending, setSending] = useState(false);
    const [sent, setSent] = useState(false);
    const [note, setNote] = useState("");
    const [noteFailed, setNoteFailed] = useState(false);

    const reduceMotion = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

    const run = (element, keyframes, options) => {
        const animation = element.animate(keyframes, { fill: "forwards", ...options });
        animationsRef.current.push(animation);
        return animation.finished;
    };

    const clearAnimations = () => {
        animationsRef.current.forEach(animation => animation.cancel());
        animationsRef.current = [];
        slipRef.current?.classList.remove("sending");
    };

    const playFoldAndDrop = async () => {
        const slip = slipRef.current;
        const stage = stageRef.current;
        if (!slip || !stage) return;

        stage.style.minHeight = `${stage.offsetHeight}px`;
        slip.classList.add("sending");
        if (reduceMotion) return;

        await wait(250);
        await run(foldBottomRef.current, [
            { transform: "rotateX(0)" },
            { transform: "rotateX(180deg)" }
        ], { duration: 450, easing: "ease-in-out" });
        await run(foldTopRef.current, [
            { transform: "rotateX(0)" },
            { transform: "rotateX(-180deg)" }
        ], { duration: 450, easing: "ease-in-out" });

        const scale = 0.4;
        const dy = frontRef.current.getBoundingClientRect().top - slip.getBoundingClientRect().top
            + 10 - (slip.offsetHeight / 3) * scale;
        await run(slip, [
            { transform: "translateY(0) rotate(0) scale(1)" },
            { transform: `translateY(${dy}px) rotate(-3deg) scale(${scale})` }
        ], { duration: 650, easing: "cubic-bezier(.5,0,.9,.5)" });
    };

    const landing = () => {
        if (!reduceMotion) {
            boxRef.current?.animate([
                { transform: "translateY(0)" },
                { transform: "translateY(6px)" },
                { transform: "translateY(-2px)" },
                { transform: "translateY(0)" }
            ], { duration: 350, easing: "ease-out" });
        }
        if (navigator.vibrate) navigator.vibrate(25);
    };

    const handleSubmit = async event => {
        event.preventDefault();

        if (!message.trim()) {
            setMessageError(true);
            document.getElementById("message")?.focus();
            return;
        }

        setMessageError(false);
        setSending(true);
        setNote("");
        setNoteFailed(false);

        const spam = new FormData(slipRef.current).get("_gotcha");
        const isTestimony = type === "Testimony";
        const row = isTestimony
            ? { name: name.trim() || null, body: message.trim() }
            : { kind: type, name: name.trim() || null, body: message.trim() };
        const request = spam ? Promise.resolve()
            : !supabase ? Promise.reject(new Error("not connected"))
            : supabase.from(isTestimony ? "testimonies" : "messages").insert(row)
                .then(({ error }) => { if (error) throw error; });

        const [, result] = await Promise.allSettled([playFoldAndDrop(), request]);

        if (result.status === "fulfilled") {
            slipRef.current.style.visibility = "hidden";
            landing();
            setNote(name.trim()
                ? `Thank you, ${name.trim()}. Your suggestion is in the box.`
                : "Thank you. Your suggestion is in the box.");
            setSent(true);
        } else {
            clearAnimations();
            if (!reduceMotion) {
                slipRef.current.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
            }
            setNoteFailed(true);
            setNote("Could not send. Check your connection and try again.");
            setSending(false);
        }
    };

    const resetForm = () => {
        clearAnimations();
        slipRef.current?.reset();
        if (slipRef.current) slipRef.current.style.visibility = "";
        if (stageRef.current) stageRef.current.style.minHeight = "";
        setName("");
        setMessage("");
        setMessageError(false);
        setSending(false);
        setSent(false);
        setNote("");
        setNoteFailed(false);
    };

    return (
        <main className="stage" id="stage" ref={stageRef}>
            <form
                className="slip"
                id="slip"
                ref={slipRef}
                method="POST"
                noValidate
                onSubmit={handleSubmit}
            >
                <div className="content">
                    <h1>What is your heart saying?</h1>
                    <p>Tell us how we can serve you better.<br/> (Feel free to share a suggestion, testimony or even a prayer point.)</p>

                    <label className="field">
                        <span>Your name (optional)</span>
                        <input
                            type="text"
                            name="name"
                            id="name"
                            autoComplete="name"
                            value={name}
                            onChange={event => setName(event.target.value)}
                        />
                    </label>
                    
                    <label className="field">
                        <span>Kindly specify</span>
                        <select name="type" value={type} onChange={event => setType(event.target.value)}>
                            <option>Suggestion</option>
                            <option>Testimony</option>
                            <option>Prayer Topic</option>
                        </select>
                    </label>



                    <label className="field">
                        <span>Your suggestion</span>
                        <textarea
                            name="message"
                            id="message"
                            maxLength="500"
                            aria-describedby="msgError"
                            aria-invalid={messageError ? "true" : undefined}
                            value={message}
                            onChange={event => setMessage(event.target.value)}
                        />
                        <div className="meta">
                            <span className="error" id="msgError" hidden={!messageError}>
                                Write your suggestion before dropping it in.
                            </span>
                            <span className="count">{message.length} / 500</span>
                        </div>
                    </label>

                    <input
                        className="gotcha"
                        type="text"
                        name="_gotcha"
                        tabIndex="-1"
                        autoComplete="off"
                        aria-hidden="true"
                    />
                    <button className="btn btn-outline" type="submit" id="send" disabled={sending}>Drop it in the box</button>
                </div>
                <div className="fold f-top" ref={foldTopRef} />
                <div className="fold f-mid" />
                <div className="fold f-bottom" ref={foldBottomRef} />
            </form>

            <div className="box" id="box" ref={boxRef}>
                <div className="box-front" id="front" ref={frontRef}>Mail box</div>
            </div>

            <p className={`note${noteFailed ? " fail" : ""}`} role="status" aria-live="polite">{note}</p>
            {sent && (
                <button className="again" type="button" onClick={resetForm} style={{ display: "block" }}>
                    Send another
                </button>
            )}
        </main>
    );
}

export default ReachOut;