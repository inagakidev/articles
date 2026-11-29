<?php

namespace App\Domain\Privacy\Enums;

/** O que a pessoa pede sobre os próprios dados (RF-384). */
enum DataRequestType: string
{
    case Access = 'access';
    case Copy = 'copy';
    case Correction = 'correction';
    case Deletion = 'deletion';
    case Sharing = 'sharing';
    case Other = 'other';
}
