import React, { useState } from "react";
import './Counter.css';

export default function Counter() {
    const [count, setCount] = useState(100);

    function increment(){
        setCount(count + 1)
    }
    function decrement(){
        setCount(count - 1)
    }
    function reset(){
        setCount(0)
    }
    return(
        <div className="counter">
            <h2>Contador</h2>
            <p className="counter__value">{count}</p>

            <div>
                <button className="counter__buttons" onClick={decrement}>-</button>
                <button className="counter__buttons" onClick={reset}>Resetar</button>
                <button className="counter__buttons" onClick={increment}>+</button>
            </div>
        </div>

    )
}