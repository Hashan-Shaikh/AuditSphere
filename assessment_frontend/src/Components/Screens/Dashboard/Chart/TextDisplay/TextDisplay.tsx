// @ts-nocheck
import React, {useEffect, useRef} from 'react';

function TextDisplay({label = '', data = '', forecast = '', percentage = '', alertType = 'success'}) {

    if(percentage>=100){
        alertType = 'success';
    } else {
        alertType = 'danger';
    }


    return (
        <div className={'card shadow-lg bg-dark'}>
            <div className={'alert m-0 p-0 bg-dark py-2'}>
                <h5 className={'text-center text-white mt-2 mb-3'}>
                    {label}
                </h5>
                <h3 className={'text-center mt-2 text-' + alertType}>
                    {percentage}%
                </h3>
                <div className="row mt-3">
                    <div className="col-md-5">
                        <h5 className={'text-center text-white mt-2'}>
                            {forecast}
                        </h5>
                        <h6 className={'text-muted text-center'}>
                            Forecast
                        </h6>
                    </div>
                    <div className="col-md-2">
                        <h3 className={'text-center text-muted mt-3'}>
                            VS
                        </h3>
                    </div>
                    <div className="col-md-5">
                        <h5 className={'text-center text-white mt-2'}>
                            {data}
                        </h5>
                        <h6 className={'text-muted text-center'}>
                            Actual
                        </h6>
                    </div>
                </div>
            </div>
        </div>
    );

}

export default TextDisplay;
