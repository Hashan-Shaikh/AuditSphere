import {GoogleLogin} from '@react-oauth/google';
import React from "react";

function GoogleSSO() {
    return (
        <GoogleLogin
            type="icon"
            onSuccess={credentialResponse => {
                console.log(credentialResponse);
            }}
            onError={() => {
                console.log('Login Failed');
            }}
        />
    );
}


export default GoogleSSO;